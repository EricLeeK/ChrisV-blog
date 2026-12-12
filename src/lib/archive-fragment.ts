export function isArchiveFragmentName(name: string): boolean {
  return name.length > '.html'.length && name.endsWith('.html') && !/[/\\\u0000-\u001f]/.test(name);
}

export function resolveArchiveFragment(
  files: Readonly<Record<string, string>>,
  name?: string,
): string | undefined {
  if (name === undefined) return undefined;

  const fragment = isArchiveFragmentName(name)
    ? files[`/src/content/blogArchive/${name}`]
    : undefined;
  if (!fragment?.trim()) throw new Error(`未找到转存正文：${name}`);

  return fragment;
}
