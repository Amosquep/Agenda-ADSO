import { useState } from "react";

export default function ContactoCard({ id, nombre, telefono, correo, etiqueta, isLoggedIn, onDelete, onEditar }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formEdit, setFormEdit] = useState({ nombre, telefono, correo, etiqueta });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormEdit((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuardar = () => {
    if (!formEdit.nombre.trim() || !formEdit.telefono.trim() || !formEdit.correo.trim()) {
      alert("Nombre, teléfono y correo son obligatorios para actualizar.");
      return;
    }
    onEditar(id, formEdit);
    setIsEditing(false);
  };

  const handleCancelar = () => {
    setFormEdit({ nombre, telefono, correo, etiqueta });
    setIsEditing(false);
  };

  return (
    <article className="bg-white border rounded-lg shadow-sm p-4 mb-4 transition-all">
      {isEditing ? (
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Modificar Información</h4>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1">Nombre</label>
            <input type="text" name="nombre" value={formEdit.nombre} onChange={handleChange} className="border rounded-md p-1.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-morado" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1">Teléfono</label>
            <input type="text" name="telefono" value={formEdit.telefono} onChange={handleChange} className="border rounded-md p-1.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-morado" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1">Correo</label>
            <input type="email" name="correo" value={formEdit.correo} onChange={handleChange} className="border rounded-md p-1.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-morado" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1">Etiqueta</label>
            <input type="text" name="etiqueta" value={formEdit.etiqueta || ""} onChange={handleChange} className="border rounded-md p-1.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-morado" />
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" onClick={handleCancelar} className="bg-gray-400 hover:bg-gray-500 text-white text-xs px-3 py-1.5 rounded-md">Cancelar</button>
            <button type="button" onClick={handleGuardar} className="bg-morado hover:bg-morado-oscuro text-white text-xs px-3 py-1.5 rounded-md font-semibold">Guardar Cambios</button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="text-lg font-semibold text-morado-oscuro">{nombre}</h3>
          <p className="text-gray-700 mt-1">📞 {telefono}</p>
          <p className="text-gray-700">✉️ {correo}</p>
          {etiqueta && <p className="bg-morado text-white text-xs rounded px-2 py-1 w-fit mt-2">{etiqueta}</p>}

          {isLoggedIn && (
            <div className="flex justify-end gap-2 mt-3 border-t pt-2 border-gray-100">
              <button type="button" onClick={() => setIsEditing(true)} className="bg-amber-500 hover:bg-amber-600 text-white text-sm px-3 py-1 rounded-md">Editar</button>
              <button type="button" onClick={() => onDelete(id)} className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1 rounded-md">Eliminar</button>
            </div>
          )}
        </>
      )}
    </article>
  );
}