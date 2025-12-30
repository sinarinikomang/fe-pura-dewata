
let events = []; // simpan sementara di memory (akan hilang kalau server restart)

export default function handler(req, res) {
  if (req.method === "POST") {
    const data = req.body;
    if(!data.tanggal || !data.pawukon || !data.namaUpacara || !data.namaPura){
      return res.status(400).json({ message: "Semua field harus diisi" });
    }

    const newEvent = { id: Date.now(), ...data };
    events.push(newEvent);
    return res.status(200).json({ message: "Acara berhasil ditambahkan", event: newEvent });
  } else if(req.method === "GET") {
    return res.status(200).json(events);
  } else {
    return res.status(405).json({ message: "Method not allowed" });
  }
}
