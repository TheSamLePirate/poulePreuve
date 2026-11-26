export function notify(title: string, body: string, _kind?: string) { window.alert(`${title}\n${body}`); }
export function downloadSource(source: string, name: string) {
  const url = URL.createObjectURL(new Blob([source], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
