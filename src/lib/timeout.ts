/** Bound every network-dependent read so a slow peer cannot stall a page. */
export async function withTimeout<T>(
  work: Promise<T>,
  milliseconds: number,
  message = "The network did not answer in time.",
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(message)), milliseconds);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
