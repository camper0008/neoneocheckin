export function apiUrl(path: string) {
  return "http://localhost:8000" + path;

  let url: string = import.meta.env.VITE_CACHE_URL;
  if (url.slice(-1) === "/") {
    url = url.slice(0, url.length - 1);
  }
  return url + path
}

