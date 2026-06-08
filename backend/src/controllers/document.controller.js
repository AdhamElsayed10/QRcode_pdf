const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { generateQRCode, embedQRInPDF } = require('../services/pdf.service');

const prisma = new PrismaClient();

exports.uploadDocuments = async (req, res) => {
  // req.files is a flat array from upload.array('files') — accepts any number of PDFs
  const files = req.files || [];

  console.log('[Upload Controller] Files received:', files.map(f => ({
    fieldname: f.fieldname,
    originalname: f.originalname,
    size: f.size,
    mimetype: f.mimetype,
    path: f.path,
  })));

  if (files.length === 0) {
    console.warn('[Upload Controller] No files found in request.');
    return res.status(400).json({ error: 'At least one PDF file is required.' });
  }

  const baseUrl = process.env.PUBLIC_APP_URL || 'http://localhost:5000';
  const results = [];

  const filesToProcess = files;

  for (const file of filesToProcess) {
    const token = uuidv4();
    const qrUrl = `${baseUrl}/pdf/${token}`;
    const title = path.basename(file.originalname, '.pdf').replace(/_/g, ' ');

    // Create document record with PROCESSING status
    const doc = await prisma.document.create({
      data: {
        title,
        originalFilePath: file.path,
        qrToken: token,
        qrUrl,
        processingStatus: 'PROCESSING',
      },
    });

    try {
      // Generate QR code image
      const qrImagePath = await generateQRCode(qrUrl, token);

      // Embed QR in PDF with fixed hardcoded placement values
      const processedPath = await embedQRInPDF(file.path, qrImagePath, {
        position: 'custom',
        customX: 520,
        customY: 30,
        qrSize: 60,
        pageSelection: 'all',
        outputFilename: `processed_${token}.pdf`,
      });

      // Update document with COMPLETED status
      const updatedDoc = await prisma.document.update({
        where: { id: doc.id },
        data: {
          processedFilePath: processedPath,
          qrImagePath,
          processingStatus: 'COMPLETED',
        },
      });

      results.push(updatedDoc);
    } catch (err) {
      console.error(`Failed to process document ${doc.title}:`, err);

      // Mark as FAILED
      await prisma.document.update({
        where: { id: doc.id },
        data: { processingStatus: 'FAILED' },
      }).catch(console.error);

      results.push({
        ...doc,
        processingStatus: 'FAILED',
        error: err.message,
      });
    }
  }

  const allFailed = results.every(r => r.processingStatus === 'FAILED');
  if (allFailed) {
    return res.status(500).json({ error: 'All documents failed to process', documents: results });
  }

  res.status(201).json({ message: 'Documents uploaded successfully', documents: results });
};

exports.getDocuments = async (req, res) => {
  const { search = '', page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const where = search
      ? { title: { contains: search, mode: 'insensitive' } }
      : {};

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.document.count({ where }),
    ]);

    res.json({ documents, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
};

exports.getDocument = async (req, res) => {
  try {
    const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch document' });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
    if (!doc) return res.status(404).json({ error: 'Document not found' });

    // Collect file deletion errors without failing the whole request
    const fileErrors = [];

    for (const fp of [doc.originalFilePath, doc.processedFilePath, doc.qrImagePath]) {
      if (fp) {
        try {
          if (fs.existsSync(fp)) fs.unlinkSync(fp);
        } catch (fileErr) {
          fileErrors.push(`${fp}: ${fileErr.message}`);
        }
      }
    }

    await prisma.document.delete({ where: { id: req.params.id } });

    if (fileErrors.length > 0) {
      return res.json({
        message: 'Document deleted, but some files could not be removed',
        fileErrors,
      });
    }

    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete document' });
  }
};

exports.downloadDocument = async (req, res) => {
  try {
    const doc = await prisma.document.findUnique({ where: { id: req.params.id } });
    if (!doc || !doc.processedFilePath) return res.status(404).json({ error: 'File not found' });

    if (!fs.existsSync(doc.processedFilePath)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.download(doc.processedFilePath, `${doc.title}.pdf`);
  } catch (err) {
    res.status(500).json({ error: 'Failed to download document' });
  }
};
