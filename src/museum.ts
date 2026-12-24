import { openMuseum } from "./open-museum";

async function start(): Promise<void> {
  const { greet } = await openMuseum(document, "./");
  greet();
}

start().catch((error) => {
  console.error(error);
  document.body.classList.add("closed");
});
