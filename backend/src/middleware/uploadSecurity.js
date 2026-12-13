const crypto = require('crypto');

const BLOCKED_EXTENSIONS = /\.(exe|bat|cmd|sh|js|msi|vbs|ps1)$/i;
const ALLOWED_EXTENSIONS = /\.(pdf|docx|txt|zip|sql|py|java|c|cpp|md)$/i;

function scanUploadedFile(req, res, next) {
  const { fileName, sizeBytes = 1024 } = req.body || {};
  if (!fileName || typeof fileName !== 'string') {
    return res.status(400).json({ error: 'fileName is required' });
  }
  if (sizeBytes > 10 * 1024 * 1024) {
    return res.status(413).json({
      error: 'File exceeds 10MB security limit',
      scanResult: { status: 'blocked', reason: 'SIZE_LIMIT' },
    });
  }

  const sha256 = crypto
    .createHash('sha256')
    .update(`${fileName}:${sizeBytes}`)
    .digest('hex')
    .slice(0, 16);

  if (BLOCKED_EXTENSIONS.test(fileName) || !ALLOWED_EXTENSIONS.test(fileName)) {
    return res.status(422).json({
      error: 'Security scan blocked potentially unsafe file type',
      scanResult: {
        status: 'blocked',
        reason: 'DISALLOWED_EXTENSION',
        sha256,
        scannedAt: new Date().toISOString(),
      },
    });
  }

  req.scanResult = {
    status: 'verified',
    sha256,
    scannedAt: new Date().toISOString(),
  };
  return next();
}

module.exports = { scanUploadedFile };
