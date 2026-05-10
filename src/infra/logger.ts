export function logStep(title: string, data: unknown) {
  console.log(`\n[${new Date().toISOString()}] ${title}`);

  console.dir(data, {
    depth: null,
  });
}
