const major = Number(process.versions.node.split('.')[0]);
if (!Number.isInteger(major) || major < 20) {
  console.error('Node.js 20 or higher is required.');
  process.exit(1);
}
