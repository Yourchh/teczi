// Configuración de la API - Cambiar por la IP privada de tu instancia EC2 backend
const API_URL = "http://10.0.3.25:5000" // Reemplazar con la IP privada real del backend

let currentUser = null

function mostrarLogin() {
  document.getElementById("login-form").style.display = "block"
  document.getElementById("registro-form").style.display = "none"
  document.getElementById("auth-message").innerHTML = ""
}

function mostrarRegistro() {
  document.getElementById("login-form").style.display = "none"
  document.getElementById("registro-form").style.display = "block"
  document.getElementById("auth-message").innerHTML = ""
}

function mostrarMensajeAuth(mensaje, tipo = "error") {
  const messageDiv = document.getElementById("auth-message")
  messageDiv.innerHTML = `<div class="${tipo}-message">${mensaje}</div>`
}

async function registrarUsuario() {
  const username = document.getElementById("registro-username").value.trim()
  const email = document.getElementById("registro-email").value.trim()
  const nombre = document.getElementById("registro-nombre").value.trim()
  const password = document.getElementById("registro-password").value

  if (!username || !email || !password) {
    mostrarMensajeAuth("Por favor completa todos los campos obligatorios")
    return
  }

  if (password.length < 6) {
    mostrarMensajeAuth("La contraseña debe tener al menos 6 caracteres")
    return
  }

  try {
    const res = await fetch(`${API_URL}/api/auth/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        username,
        email,
        password,
        nombre_completo: nombre,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      mostrarMensajeAuth(data.error || "Error al registrar usuario")
      return
    }

    mostrarMensajeAuth(`✅ ${data.msg}. Ahora puedes iniciar sesión.`, "success")
    setTimeout(() => mostrarLogin(), 2000)
  } catch (error) {
    mostrarMensajeAuth("Error de conexión con el servidor")
    console.error("Error:", error)
  }
}

async function iniciarSesion() {
  const username = document.getElementById("login-username").value.trim()
  const password = document.getElementById("login-password").value

  if (!username || !password) {
    mostrarMensajeAuth("Por favor ingresa usuario y contraseña")
    return
  }

  try {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      mostrarMensajeAuth(data.error || "Error al iniciar sesión")
      return
    }

    currentUser = data.user
    mostrarAplicacion()
  } catch (error) {
    mostrarMensajeAuth("Error de conexión con el servidor")
    console.error("Error:", error)
  }
}

async function cerrarSesion() {
  try {
    await fetch(`${API_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    })

    currentUser = null
    document.getElementById("auth-screen").style.display = "flex"
    document.getElementById("main-app").style.display = "none"
    mostrarLogin()
  } catch (error) {
    console.error("Error al cerrar sesión:", error)
  }
}

function mostrarAplicacion() {
  document.getElementById("auth-screen").style.display = "none"
  document.getElementById("main-app").style.display = "block"
  document.getElementById("user-name").textContent = `👤 ${currentUser.nombre_completo || currentUser.username}`
}

async function verificarSesion() {
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      credentials: "include",
    })

    if (res.ok) {
      const data = await res.json()
      currentUser = data
      mostrarAplicacion()
    } else {
      document.getElementById("auth-screen").style.display = "flex"
      document.getElementById("main-app").style.display = "none"
    }
  } catch (error) {
    console.error("Error al verificar sesión:", error)
    document.getElementById("auth-screen").style.display = "flex"
    document.getElementById("main-app").style.display = "none"
  }
}

// Función para mostrar loading
function showLoading() {
  document.getElementById("loading").style.display = "block"
  document.getElementById("resultado").classList.remove("active")
}

// Función para ocultar loading
function hideLoading() {
  document.getElementById("loading").style.display = "none"
}

// Función para mostrar resultados
function mostrarResultado(html) {
  hideLoading()
  const resultadoDiv = document.getElementById("resultado")
  resultadoDiv.innerHTML = html
  resultadoDiv.classList.add("active")
}

// Función para manejar errores
function mostrarError(mensaje) {
  hideLoading()
  mostrarResultado(`
        <div class="error-message">
            <h3>❌ Error</h3>
            <p>${mensaje}</p>
        </div>
    `)
}

// Verificar estado del backend
async function verificarBackend() {
  try {
    const res = await fetch(`${API_URL}/api/status`)
    const data = await res.json()
    console.log("Backend status:", data)
    return true
  } catch (error) {
    console.error("Backend no disponible:", error)
    return false
  }
}

// Listar todos los cursos
async function listarCursos() {
  showLoading()
  try {
    const res = await fetch(`${API_URL}/api/cursos`)
    if (!res.ok) throw new Error("Error al obtener cursos")

    const cursos = await res.json()

    if (cursos.length === 0) {
      mostrarResultado(`
                <h3>📚 Cursos Disponibles</h3>
                <p>No hay cursos registrados aún.</p>
            `)
      return
    }

    const cursosHTML = cursos
      .map(
        (curso) => `
            <div class="curso-card">
                <h4>📖 ${curso.nombre}</h4>
                <p><strong>ID:</strong> ${curso.id}</p>
                ${curso.descripcion ? `<p><strong>Descripción:</strong> ${curso.descripcion}</p>` : ""}
                <p><strong>Fecha de creación:</strong> ${new Date(curso.fecha_creacion).toLocaleDateString("es-ES")}</p>
                <div class="card-actions">
                    <button onclick="editarCurso(${curso.id})" class="btn-small btn-edit">✏️ Editar</button>
                    <button onclick="eliminarCurso(${curso.id})" class="btn-small btn-delete">🗑️ Eliminar</button>
                </div>
            </div>
        `,
      )
      .join("")

    mostrarResultado(`
            <h3>📚 Cursos Disponibles (${cursos.length})</h3>
            ${cursosHTML}
        `)
  } catch (error) {
    mostrarError("No se pudieron cargar los cursos. Verifica la conexión con el backend.")
    console.error("Error:", error)
  }
}

// Registrar nuevo alumno
async function registrarAlumno() {
  const nombre = prompt("Ingresa el nombre completo del alumno:")
  if (!nombre || nombre.trim() === "") {
    alert("El nombre no puede estar vacío")
    return
  }

  const email = prompt("Ingresa el email del alumno (opcional):")

  showLoading()
  try {
    const body = { nombre: nombre.trim() }
    if (email && email.trim() !== "") {
      body.email = email.trim()
    }

    const res = await fetch(`${API_URL}/api/alumnos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    })

    if (!res.ok) throw new Error("Error al registrar alumno")

    const data = await res.json()

    mostrarResultado(`
            <div class="success-message">
                <h3>✅ Alumno Registrado Exitosamente</h3>
                <p><strong>ID:</strong> ${data.id}</p>
                <p><strong>Nombre:</strong> ${nombre}</p>
                ${email ? `<p><strong>Email:</strong> ${email}</p>` : ""}
            </div>
        `)
  } catch (error) {
    mostrarError("No se pudo registrar el alumno. Intenta nuevamente.")
    console.error("Error:", error)
  }
}

// Agregar nuevo curso
async function agregarCurso() {
  const nombre = prompt("Ingresa el nombre del curso:")
  if (!nombre || nombre.trim() === "") {
    alert("El nombre del curso no puede estar vacío")
    return
  }

  const descripcion = prompt("Ingresa una descripción del curso (opcional):")

  showLoading()
  try {
    const body = { nombre: nombre.trim() }
    if (descripcion && descripcion.trim() !== "") {
      body.descripcion = descripcion.trim()
    }

    const res = await fetch(`${API_URL}/api/cursos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    })

    if (!res.ok) throw new Error("Error al crear curso")

    const data = await res.json()

    mostrarResultado(`
            <div class="success-message">
                <h3>✅ Curso Creado Exitosamente</h3>
                <p><strong>ID:</strong> ${data.id}</p>
                <p><strong>Nombre:</strong> ${nombre}</p>
                ${descripcion ? `<p><strong>Descripción:</strong> ${descripcion}</p>` : ""}
            </div>
        `)
  } catch (error) {
    mostrarError("No se pudo crear el curso. Intenta nuevamente.")
    console.error("Error:", error)
  }
}

// Inscribir alumno a curso
async function inscribirAlumno() {
  const alumnoId = prompt("Ingresa el ID del alumno:")
  if (!alumnoId || isNaN(alumnoId)) {
    alert("Debes ingresar un ID de alumno válido")
    return
  }

  const cursoId = prompt("Ingresa el ID del curso:")
  if (!cursoId || isNaN(cursoId)) {
    alert("Debes ingresar un ID de curso válido")
    return
  }

  showLoading()
  try {
    const res = await fetch(`${API_URL}/api/inscribir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        alumno_id: Number.parseInt(alumnoId),
        curso_id: Number.parseInt(cursoId),
      }),
    })

    if (!res.ok) {
      const errorData = await res.json()
      throw new Error(errorData.error || "Error al inscribir")
    }

    const data = await res.json()

    mostrarResultado(`
            <div class="success-message">
                <h3>✅ Inscripción Exitosa</h3>
                <p>${data.msg}</p>
                <p><strong>Alumno ID:</strong> ${alumnoId}</p>
                <p><strong>Curso ID:</strong> ${cursoId}</p>
            </div>
        `)
  } catch (error) {
    mostrarError(error.message || "No se pudo completar la inscripción. Verifica que el alumno y curso existan.")
    console.error("Error:", error)
  }
}

// Ver todas las inscripciones
async function verInscripciones() {
  showLoading()
  try {
    const res = await fetch(`${API_URL}/api/inscripciones`, {
      credentials: "include",
    })
    if (!res.ok) throw new Error("Error al obtener inscripciones")

    const inscripciones = await res.json()

    if (inscripciones.length === 0) {
      mostrarResultado(`
                <h3>📋 Inscripciones</h3>
                <p>No hay inscripciones registradas aún.</p>
            `)
      return
    }

    const inscripcionesHTML = inscripciones
      .map(
        (insc) => `
            <div class="inscripcion-card">
                <h4>📝 Inscripción #${insc.id || "N/A"}</h4>
                <p><strong>👤 Alumno:</strong> ${insc.alumno_nombre || `ID: ${insc.alumno_id}`}</p>
                <p><strong>📖 Curso:</strong> ${insc.curso_nombre || `ID: ${insc.curso_id}`}</p>
                ${insc.fecha_inscripcion ? `<p><strong>📅 Fecha:</strong> ${new Date(insc.fecha_inscripcion).toLocaleDateString("es-ES")}</p>` : ""}
            </div>
        `,
      )
      .join("")

    mostrarResultado(`
            <h3>📋 Inscripciones Registradas (${inscripciones.length})</h3>
            ${inscripcionesHTML}
        `)
  } catch (error) {
    mostrarError("No se pudieron cargar las inscripciones. Verifica la conexión con el backend.")
    console.error("Error:", error)
  }
}

// Listar todos los alumnos
async function listarAlumnos() {
  showLoading()
  try {
    const res = await fetch(`${API_URL}/api/alumnos`, {
      credentials: "include",
    })
    if (!res.ok) throw new Error("Error al obtener alumnos")

    const alumnos = await res.json()

    if (alumnos.length === 0) {
      mostrarResultado(`
                <h3>👥 Alumnos Registrados</h3>
                <p>No hay alumnos registrados aún.</p>
            `)
      return
    }

    const alumnosHTML = alumnos
      .map(
        (alumno) => `
            <div class="alumno-card">
                <h4>👤 ${alumno.nombre}</h4>
                <p><strong>ID:</strong> ${alumno.id}</p>
                ${alumno.email ? `<p><strong>Email:</strong> ${alumno.email}</p>` : ""}
                <p><strong>Fecha de registro:</strong> ${new Date(alumno.fecha_registro).toLocaleDateString("es-ES")}</p>
                <div class="card-actions">
                    <button onclick="editarAlumno(${alumno.id})" class="btn-small btn-edit">✏️ Editar</button>
                    <button onclick="eliminarAlumno(${alumno.id})" class="btn-small btn-delete">🗑️ Eliminar</button>
                </div>
            </div>
        `,
      )
      .join("")

    mostrarResultado(`
            <h3>👥 Alumnos Registrados (${alumnos.length})</h3>
            ${alumnosHTML}
        `)
  } catch (error) {
    mostrarError("No se pudieron cargar los alumnos. Verifica la conexión con el backend.")
    console.error("Error:", error)
  }
}

// Editar curso
async function editarCurso(cursoId) {
  try {
    // Obtener datos actuales del curso
    const res = await fetch(`${API_URL}/api/cursos/${cursoId}`, {
      credentials: "include",
    })
    if (!res.ok) throw new Error("Error al obtener curso")

    const curso = await res.json()

    const nombre = prompt("Ingresa el nuevo nombre del curso:", curso.nombre)
    if (!nombre || nombre.trim() === "") {
      alert("El nombre no puede estar vacío")
      return
    }

    const descripcion = prompt("Ingresa la nueva descripción del curso:", curso.descripcion || "")

    showLoading()

    const updateRes = await fetch(`${API_URL}/api/cursos/${cursoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
      }),
    })

    if (!updateRes.ok) throw new Error("Error al actualizar curso")

    const data = await updateRes.json()

    mostrarResultado(`
            <div class="success-message">
                <h3>✅ Curso Actualizado Exitosamente</h3>
                <p>${data.msg}</p>
            </div>
        `)

    // Recargar lista de cursos después de 2 segundos
    setTimeout(() => listarCursos(), 2000)
  } catch (error) {
    mostrarError("No se pudo actualizar el curso. Intenta nuevamente.")
    console.error("Error:", error)
  }
}

// Eliminar curso
async function eliminarCurso(cursoId) {
  if (!confirm("¿Estás seguro de que deseas eliminar este curso? Esta acción no se puede deshacer.")) {
    return
  }

  showLoading()
  try {
    const res = await fetch(`${API_URL}/api/cursos/${cursoId}`, {
      method: "DELETE",
      credentials: "include",
    })

    if (!res.ok) throw new Error("Error al eliminar curso")

    const data = await res.json()

    mostrarResultado(`
            <div class="success-message">
                <h3>✅ Curso Eliminado</h3>
                <p>${data.msg}</p>
            </div>
        `)

    // Recargar lista de cursos después de 2 segundos
    setTimeout(() => listarCursos(), 2000)
  } catch (error) {
    mostrarError("No se pudo eliminar el curso. Puede que tenga inscripciones asociadas.")
    console.error("Error:", error)
  }
}

// Editar alumno
async function editarAlumno(alumnoId) {
  try {
    // Obtener datos actuales del alumno
    const res = await fetch(`${API_URL}/api/alumnos/${alumnoId}`, {
      credentials: "include",
    })
    if (!res.ok) throw new Error("Error al obtener alumno")

    const alumno = await res.json()

    const nombre = prompt("Ingresa el nuevo nombre del alumno:", alumno.nombre)
    if (!nombre || nombre.trim() === "") {
      alert("El nombre no puede estar vacío")
      return
    }

    const email = prompt("Ingresa el nuevo email del alumno:", alumno.email || "")

    showLoading()

    const updateRes = await fetch(`${API_URL}/api/alumnos/${alumnoId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        nombre: nombre.trim(),
        email: email.trim(),
      }),
    })

    if (!updateRes.ok) throw new Error("Error al actualizar alumno")

    const data = await updateRes.json()

    mostrarResultado(`
            <div class="success-message">
                <h3>✅ Alumno Actualizado Exitosamente</h3>
                <p>${data.msg}</p>
            </div>
        `)

    // Recargar lista de alumnos después de 2 segundos
    setTimeout(() => listarAlumnos(), 2000)
  } catch (error) {
    mostrarError("No se pudo actualizar el alumno. Intenta nuevamente.")
    console.error("Error:", error)
  }
}

// Eliminar alumno
async function eliminarAlumno(alumnoId) {
  if (!confirm("¿Estás seguro de que deseas eliminar este alumno? Esta acción eliminará también sus inscripciones.")) {
    return
  }

  showLoading()
  try {
    const res = await fetch(`${API_URL}/api/alumnos/${alumnoId}`, {
      method: "DELETE",
      credentials: "include",
    })

    if (!res.ok) throw new Error("Error al eliminar alumno")

    const data = await res.json()

    mostrarResultado(`
            <div class="success-message">
                <h3>✅ Alumno Eliminado</h3>
                <p>${data.msg}</p>
            </div>
        `)

    // Recargar lista de alumnos después de 2 segundos
    setTimeout(() => listarAlumnos(), 2000)
  } catch (error) {
    mostrarError("No se pudo eliminar el alumno.")
    console.error("Error:", error)
  }
}

window.addEventListener("load", async () => {
  await verificarSesion()
  const backendOk = await verificarBackend()
  if (!backendOk && currentUser) {
    mostrarError("No se puede conectar con el servidor backend. Verifica que esté en ejecución.")
  }
})
