import { useState } from "react";

export default function FormularioContacto({ onAgregar }) {
  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    correo: "",
    etiqueta: "",
  });

  // Estado para capturar los mensajes de error individuales debajo de cada campo
  const [errores, setErrores] = useState({ nombre: "", telefono: "", correo: "" });
  const [enviando, setEnviando] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  function validarFormulario() {
    const nuevosErrores = { nombre: "", telefono: "", correo: "" };
    
    // 1. Validación de Nombre (mínimo 3 letras, sin caracteres raros)
    const regexNombre = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{3,50}$/;
    if (!form.nombre.trim()) {
      nuevosErrores.nombre = "El nombre es obligatorio.";
    } else if (!regexNombre.test(form.nombre.trim())) {
      nuevosErrores.nombre = "El nombre debe tener mínimo 3 letras (sin números ni caracteres especiales).";
    }

    // 2. Validación de Teléfono (solo números, entre 7 y 15 dígitos)
    const regexTelefono = /^[0-9]{7,15}$/;
    if (!form.telefono.trim()) {
      nuevosErrores.telefono = "El teléfono es obligatorio.";
    } else if (!regexTelefono.test(form.telefono.trim())) {
      nuevosErrores.telefono = "El teléfono debe contener solo números (entre 7 y 15 dígitos).";
    }

    // 3. Validación de Correo electrónico
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.correo.trim()) {
      nuevosErrores.correo = "El correo electrónico es obligatorio.";
    } else if (!regexCorreo.test(form.correo.trim())) {
      nuevosErrores.correo = "Ingrese una estructura de correo válida (ejemplo@dominio.com).";
    }

    setErrores(nuevosErrores);

    return !nuevosErrores.nombre && !nuevosErrores.telefono && !nuevosErrores.correo;
  }

  const onSubmit = async (e) => {
    e.preventDefault();

    const esValido = validarFormulario();
    if (!esValido) return;

    try {
      setEnviando(true); // Se activa el estado "⏳ Guardando..." y deshabilita el botón
      
      // Esperamos a que la promesa del fetch en App.jsx termine por completo
      await onAgregar({
        nombre: form.nombre.trim(),
        telefono: form.telefono.trim(),
        correo: form.correo.trim(),
        etiqueta: form.etiqueta.trim() || null
      });

      // Si se guarda exitosamente, reiniciamos el formulario y los errores anteriores
      setForm({ nombre: "", telefono: "", correo: "", etiqueta: "" });
      setErrores({ nombre: "", telefono: "", correo: "" });
    } catch (error) {
      console.error("Error al procesar el envío:", error);
    } finally {
      setEnviando(false); // Restablece el botón a "Agregar contacto" al finalizar
    }
  };

  return (
    <form onSubmit={onSubmit} className="bg-white shadow-md rounded-lg p-5 flex flex-col gap-4 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Nuevo contacto</h2>
      
      <div>
        <label className="text-sm font-semibold block mb-1">Nombre *</label>
        <input name="nombre" type="text" value={form.nombre} onChange={onChange} placeholder="Ej: Ana López" className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-morado" />
        {errores.nombre && <p className="mt-1 text-xs text-red-600 font-medium">⚠️ {errores.nombre}</p>}
      </div>

      <div>
        <label className="text-sm font-semibold block mb-1">Teléfono *</label>
        <input name="telefono" type="text" value={form.telefono} onChange={onChange} placeholder="Ej: 3001234567" className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-morado" />
        {errores.telefono && <p className="mt-1 text-xs text-red-600 font-medium">⚠️ {errores.telefono}</p>}
      </div>

      <div>
        <label className="text-sm font-semibold block mb-1">Correo *</label>
        <input name="correo" type="text" value={form.correo} onChange={onChange} placeholder="Ej: ana@sena.edu.co" className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-morado" />
        {errores.correo && <p className="mt-1 text-xs text-red-600 font-medium">⚠️ {errores.correo}</p>}
      </div>

      <div>
        <label className="text-sm font-semibold block mb-1">Etiqueta opcional</label>
        <input name="etiqueta" type="text" value={form.etiqueta} onChange={onChange} placeholder="Ej: Trabajo" className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-morado" />
      </div>

      <button
        type="submit"
        disabled={enviando}
        className={`py-2 rounded-md font-semibold transition-colors mt-2 text-white ${
          enviando ? "bg-purple-300 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
        }`}
      >
        {enviando ? "⏳ Guardando..." : "Agregar contacto"}
      </button>
    </form>
  );
}