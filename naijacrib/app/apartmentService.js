const BASE_URL = "http://192.168.1.243:3000"; 

export async function getApartments() {
  const res = await fetch(`${BASE_URL}/apartments`);
  return res.json();
}

export async function getApartmentById(id) {
  const res = await fetch(`${BASE_URL}/apartments/${id}`);
  return res.json();
}

export async function searchApartments(query) {
  const params = new URLSearchParams(query).toString();
  const res = await fetch(`${BASE_URL}/apartments/search?${params}`);
  return res.json();
}
