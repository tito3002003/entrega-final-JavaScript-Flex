const habitacionesContainer = document.getElementById("habitaciones");
const selectHabitacion = document.getElementById("habitacion");
const formReserva = document.getElementById("formReserva");
const listaReservas = document.getElementById("listaReservas");

let habitacionesData = [];
let reservasRealizadas = [];

fetch("data/habitaciones.json")
  .then(response => response.json())
  .then(habitaciones => {
    habitacionesData = habitaciones;
    renderHabitaciones();
    renderSelect();
  })
  .catch(() => {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudieron cargar las cabañas"
    });
  });

function renderHabitaciones() {
  habitacionesContainer.innerHTML = "";

  habitacionesData.forEach(habitacion => {
    const div = document.createElement("div");
    const disponible = habitacion.stock > 0;

    div.classList.add("habitacion-card");

    if (!disponible) {
      div.classList.add("agotada");
    }

    div.innerHTML = `
      <img src="img/${habitacion.imagen}" alt="${habitacion.nombre}">
      <h3>${habitacion.nombre}</h3>
      <p>Capacidad: ${habitacion.capacidad} personas</p>
      <p>Precio: $${habitacion.precio}</p>
      <p>Disponible: ${disponible ? "Sí" : "No"}</p>
    `;

    habitacionesContainer.appendChild(div);
  });
}

function renderSelect() {
  selectHabitacion.innerHTML = '<option value="">Selecciona una habitación</option>';

  habitacionesData.forEach(habitacion => {
    if (habitacion.stock > 0) {
      const option = document.createElement("option");
      option.value = habitacion.id;
      option.textContent = `${habitacion.nombre} (${habitacion.stock} disponibles)`;
      selectHabitacion.appendChild(option);
    }
  });
}

function renderReservas() {
  listaReservas.innerHTML = "";

  if (reservasRealizadas.length === 0) {
    listaReservas.innerHTML = "<p>Todavía no hay reservas cargadas.</p>";
    return;
  }

  reservasRealizadas.forEach(reserva => {
    const div = document.createElement("div");
    div.classList.add("reserva-item");

    div.innerHTML = `
      <p><strong>${reserva.nombre}</strong> reservó ${reserva.habitacion}</p>
      <p>Ingreso: ${reserva.ingreso} | Salida: ${reserva.salida}</p>
      <p>Total: $${reserva.precio}</p>
    `;

    listaReservas.appendChild(div);
  });
}

formReserva.addEventListener("submit", function(e) {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const email = document.getElementById("email").value.trim();
  const telefono = document.getElementById("telefono").value.trim();
  const fechaIngreso = document.getElementById("fechaIngreso").value;
  const fechaSalida = document.getElementById("fechaSalida").value;
  const habitacionId = parseInt(selectHabitacion.value);

  if (!habitacionId) {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Debes seleccionar una habitación"
    });
    return;
  }

  if (fechaSalida <= fechaIngreso) {
    Swal.fire({
      icon: "error",
      title: "Fechas incorrectas",
      text: "La fecha de salida debe ser posterior a la fecha de ingreso"
    });
    return;
  }

  const habitacion = habitacionesData.find(h => h.id === habitacionId);

  habitacion.stock--;

  const nuevaReserva = {
    nombre: nombre,
    email: email,
    telefono: telefono,
    habitacion: habitacion.nombre,
    ingreso: fechaIngreso,
    salida: fechaSalida,
    precio: habitacion.precio
  };

  reservasRealizadas.push(nuevaReserva);

  renderHabitaciones();
  renderSelect();
  renderReservas();

  Swal.fire({
    title: "Reserva confirmada",
    html: `
      <strong>Nombre:</strong> ${nombre}<br>
      <strong>Email:</strong> ${email}<br>
      <strong>Teléfono:</strong> ${telefono}<br>
      <strong>Habitación:</strong> ${habitacion.nombre}<br>
      <strong>Ingreso:</strong> ${fechaIngreso}<br>
      <strong>Salida:</strong> ${fechaSalida}<br>
      <strong>Precio:</strong> $${habitacion.precio}
    `,
    icon: "success",
    confirmButtonText: "Aceptar"
  });

  formReserva.reset();
});