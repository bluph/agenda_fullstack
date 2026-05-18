import { useState, useEffect } from "react";

export default function App() {
  const [contactos, setContactos] = useState([]);
  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    direccion: "",
    comuna: "",
  });
  
  const [vista, setVista] = useState("formulario");

  // URL de tu servidor Node.js/Express
  const API_URL = "http://localhost:5001/api/contactos";

  // 1. READ: Obtener contactos del backend al cargar la app
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setContactos(data);
        }
      })
      .catch((err) => console.error("Error al traer contactos:", err));
  }, []);

  function handleCambio(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // 2. CREATE: Enviar el nuevo contacto al backend
  async function handleAgregar(e) {
    e.preventDefault();

    if (!form.nombre || !form.telefono || !form.direccion || !form.comuna) {
      alert("Parámetros incompletos");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form), // Enviamos los datos del formulario
      });

      if (response.ok) {
        const nuevoContacto = await response.json();
        // Agregamos el contacto que nos devuelve el backend (ya con su ID de Postgres)
        setContactos([nuevoContacto, ...contactos]);
        setForm({ nombre: "", telefono: "", direccion: "", comuna: "" });
        setVista("lista");
      } else {
        alert("Error al guardar en el servidor");
      }
    } catch (error) {
      console.error("Error en la petición POST:", error);
    }
  }

  // 3. DELETE: Borrar el contacto en el backend usando su ID
  async function handleEliminar(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        // Si el backend lo borró con éxito, lo quitamos del estado en React
        setContactos(contactos.filter((c) => c.id !== id));
      } else {
        alert("Error al eliminar el contacto del servidor");
      }
    } catch (error) {
      console.error("Error en la petición DELETE:", error);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-center text-green-600 mb-6">
        Agenda de Contactos
      </h1>

      {/* BOTONES DE NAVEGACIÓN */}
      <div className="flex justify-center space-x-4 max-w-md mx-auto mb-8">
        <button
          onClick={() => setVista("formulario")}
          className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
            vista === "formulario"
              ? "bg-green-500 text-white shadow"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          }`}
        >
          Agregar Contacto
        </button>
        <button
          onClick={() => setVista("lista")}
          className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
            vista === "lista"
              ? "bg-green-500 text-white shadow"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          }`}
        >
          Ver Contactos ({contactos.length})
        </button>
      </div>

      {/* CONTENIDO CONDICIONAL */}
      
      {/* Vista del Formulario */}
      {vista === "formulario" && (
        <form
          onSubmit={handleAgregar}
          className="bg-white rounded-xl shadow p-6 max-w-md mx-auto mb-8 space-y-4"
        >
          <h2 className="text-lg font-semibold text-gray-700">Nuevo contacto</h2>

          <input
            type="text"
            name="nombre"
            placeholder="Nombre"
            value={form.nombre}
            onChange={handleCambio}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
          />
          <input
            type="tel"
            name="telefono"
            placeholder="Teléfono"
            value={form.telefono}
            onChange={handleCambio}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
          />
          <input
            type="text"
            name="direccion"
            placeholder="Dirección"
            value={form.direccion}
            onChange={handleCambio}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
          />
          <input
            type="text"
            name="comuna"
            placeholder="Comuna"
            value={form.comuna}
            onChange={handleCambio}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400"
          />

          <button
            type="submit"
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded-lg transition-colors"
          >
            Añadir contacto
          </button>
        </form>
      )}

      {/* Vista de la Lista de Contactos */}
      {vista === "lista" && (
        <div className="max-w-md mx-auto space-y-3">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Contactos Guardados</h2>
          
          {contactos.length === 0 && (
            <p className="text-center text-gray-400 py-8 bg-white rounded-xl shadow">
              No hay contactos en tu agenda.
            </p>
          )}

          {contactos.map((c) => (
            <div
              key={c.id} // Aquí c.id ahora viene directamente de Postgres
              className="bg-white rounded-xl shadow px-5 py-4 flex justify-between items-start"
            >
              <div>
                <p className="font-bold text-gray-800">{c.nombre}</p>
                <p className="text-sm text-blue-500">{c.telefono}</p>
                <p className="text-sm text-gray-600">{c.direccion}</p>
                <p className="text-sm text-gray-500">{c.comuna}</p>
              </div>
              <button
                onClick={() => handleEliminar(c.id)}
                className="text-red-400 hover:text-red-600 text-sm font-semibold bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors"
              >
                Borrar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}