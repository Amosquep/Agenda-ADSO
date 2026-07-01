import { useState, useEffect } from "react";
import ContactoCard from "./components/ContactoCard";
import FormularioContacto from "./components/FormularioContacto";

const API_URL = "http://localhost:5000/api";

export default function App() {
  const [contactos, setContactos] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState("");
  
  // Modales e inputs
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/contactos`)
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data) => setContactos(data))
      .catch(() => setErrorGlobal("No se pudieron cargar los contactos. Verifica que el backend y MySQL estén encendidos."));
  }, []);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario: username.trim(), password }),
    })
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data) => {
        if (data.success) {
          setIsLoggedIn(true);
          setShowLoginModal(false);
          setUsername("");
          setPassword("");
        }
      })
      .catch(() => alert("❌ Credenciales incorrectas."));
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!regUsername.trim() || !regPassword.trim()) return;

    fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario: regUsername.trim(), password: regPassword }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Error al registrar");
        return data;
      })
      .then((data) => {
        alert(`✅ ${data.message}`);
        setShowRegisterModal(false);
        setRegUsername("");
        setRegPassword("");
      })
      .catch((err) => alert(`❌ ${err.message}`));
  };

  // Retorna la promesa para sincronizar el estado "Guardando..."
  const agregarContacto = (nuevo) => {
    return fetch(`${API_URL}/contactos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevo),
    })
      .then((res) => res.json())
      .then((nuevoDesdeBD) => {
        // CORREGIDO: Ahora el nombre de la variable coincide perfectamente
        setContactos((prev) => [nuevoDesdeBD, ...prev]);
      });
  };

  const eliminarContacto = (id) => {
    fetch(`${API_URL}/contactos/${id}`, { method: "DELETE" })
      .then(() => setContactos((prev) => prev.filter((c) => c.id !== id)));
  };

  const editarContacto = (id, datosActualizados) => {
    fetch(`${API_URL}/contactos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosActualizados),
    })
      .then(() => {
        setContactos((prev) =>
          prev.map((c) => (c.id === id ? { ...c, ...datosActualizados } : c))
        );
      });
  };

  return (
    <main className="max-w-2xl mx-auto mt-10 p-4 relative">
      {/* Barra de Autenticación Superior */}
      <div className="flex justify-end gap-2 mb-4">
        {isLoggedIn ? (
          <button onClick={() => setIsLoggedIn(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 text-xs font-semibold rounded-md shadow-sm">🔒 Cerrar Sesión</button>
        ) : (
          <>
            <button onClick={() => setShowLoginModal(true)} className="bg-morado hover:bg-morado-oscuro text-white px-4 py-2 text-xs font-semibold rounded-md shadow-sm">🔑 Iniciar Sesión</button>
            <button onClick={() => setShowRegisterModal(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold rounded-md shadow-sm">📝 Registrarse</button>
          </>
        )}
      </div>

      {/* Modal de Login */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <form onSubmit={handleLoginSubmit} className="bg-white p-6 rounded-lg shadow-xl w-80 flex flex-col gap-4">
            <h3 className="text-lg font-bold text-morado-oscuro">Acceso Administrativo</h3>
            <input type="text" placeholder="Usuario" value={username} onChange={(e) => setUsername(e.target.value)} className="border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-morado" />
            <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-morado" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowLoginModal(false)} className="bg-gray-300 text-gray-700 text-xs px-3 py-1.5 rounded-md">Cancelar</button>
              <button type="submit" className="bg-morado text-white text-xs px-3 py-1.5 rounded-md font-semibold">Ingresar</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal de Registro */}
      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <form onSubmit={handleRegisterSubmit} className="bg-white p-6 rounded-lg shadow-xl w-80 flex flex-col gap-4">
            <h3 className="text-lg font-bold text-emerald-700">Crear Cuenta</h3>
            <input type="text" placeholder="Nuevo Usuario" value={regUsername} onChange={(e) => setRegUsername(e.target.value)} className="border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <input type="password" placeholder="Contraseña" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} className="border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowRegisterModal(false)} className="bg-gray-300 text-gray-700 text-xs px-3 py-1.5 rounded-md">Cancelar</button>
              <button type="submit" className="bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-md font-semibold">Registrar</button>
            </div>
          </form>
        </div>
      )}

      <h1 className="text-3xl font-bold text-morado text-center mb-2">Agenda ADSO v6</h1>
      {errorGlobal && <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm">{errorGlobal}</div>}

      <FormularioContacto onAgregar={agregarContacto} />

      <div className="mt-6">
        {contactos.map((c) => (
          <ContactoCard
            key={c.id}
            id={c.id}
            nombre={c.nombre}
            telefono={c.telefono}
            correo={c.correo}
            etiqueta={c.etiqueta}
            isLoggedIn={isLoggedIn}
            onDelete={eliminarContacto}
            onEditar={editarContacto}
          />
        ))}
      </div>
    </main>
  );
}