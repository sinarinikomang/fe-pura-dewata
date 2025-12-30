import formidable from "formidable";

export const config = {
  api: {
    bodyParser: false, // karena pakai FormData
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "PUT") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"}/pura`;
  const editingId = req.query.id;

  // parse form data
  const form = new formidable.IncomingForm();
  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    const formData = new FormData();
    // append all fields
    Object.keys(fields).forEach((key) => formData.append(key, fields[key]));

    // append files
    if (files.fotos) {
      const fotos = Array.isArray(files.fotos) ? files.fotos : [files.fotos];
      fotos.forEach((f) => {
        formData.append("fotos[]", fs.createReadStream(f.filepath), f.originalFilename);
      });
    }

    try {
      const response = await fetch(editingId ? `${API_URL}/${editingId}` : API_URL, {
        method: editingId ? "POST" : "POST",
        body: formData,
        headers: {
          Authorization: "Basic " + Buffer.from("admin:admin123").toString("base64"),
        },
      });

      const json = await response.json();
      res.status(response.status).json(json);
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  });
}
