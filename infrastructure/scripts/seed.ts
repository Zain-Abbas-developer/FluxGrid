async function seed() {
  console.log('Seeding...');
  // await db.user.create({ email: 'admin@test.com', role: 'ADMIN' });
  // await db.product.createMany({ data: [...] });
  console.log('Done ✅');
}
seed().catch(console.error);