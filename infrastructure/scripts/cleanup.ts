async function cleanup() {
  const now = new Date();
  // await db.session.deleteMany({ where: { expiresAt: { lt: now } } });
  // await db.tempFile.deleteMany({ where: { createdAt: { lt: cutoff } } });
  console.log('Cleanup done');
}
cleanup();