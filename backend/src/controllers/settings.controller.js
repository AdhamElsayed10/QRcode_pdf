const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const DEFAULTS = {
  qrPosition: 'custom',
  qrSize: 60,
  customX: 520,
  customY: 30,
  applyTo: 'all',
};

exports.getSettings = async (req, res) => {
  try {
    let settings = await prisma.qRSettings.findFirst();
    if (!settings) {
      settings = await prisma.qRSettings.create({ data: DEFAULTS });
    }
    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { qrPosition, qrSize, customX, customY, applyTo } = req.body;

    let settings = await prisma.qRSettings.findFirst();

    const data = {};
    if (qrPosition !== undefined) data.qrPosition = qrPosition;
    if (qrSize !== undefined) data.qrSize = parseInt(qrSize);
    if (customX !== undefined) data.customX = parseInt(customX);
    if (customY !== undefined) data.customY = parseInt(customY);
    if (applyTo !== undefined) data.applyTo = applyTo;

    if (settings) {
      settings = await prisma.qRSettings.update({
        where: { id: settings.id },
        data,
      });
    } else {
      settings = await prisma.qRSettings.create({
        data: { ...DEFAULTS, ...data },
      });
    }

    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};
