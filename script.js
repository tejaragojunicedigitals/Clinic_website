const CLINIC_WHATSAPP_NUMBER = "917799129128";
const GOOGLE_FORM_URL = "";

const branches = {
  vanasthalipuram: {
    label: "Vanasthalipuram, Hyderabad",
    address: "Near main road, Vanasthalipuram, Hyderabad, Telangana",
    slots: {
      1: ["09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM", "12:30 PM"],
      2: ["09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM", "12:30 PM"],
      3: ["09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM", "12:30 PM"],
      4: ["05:00 PM", "05:45 PM", "06:30 PM", "07:15 PM", "08:00 PM"],
      5: ["05:00 PM", "05:45 PM", "06:30 PM", "07:15 PM", "08:00 PM"],
      6: ["10:00 AM", "10:45 AM", "11:30 AM", "12:15 PM", "01:00 PM"],
      0: []
    }
  },
  uppal: {
    label: "Uppal, Hyderabad",
    address: "Close to Uppal junction, Hyderabad, Telangana",
    slots: {
      1: ["05:00 PM", "05:45 PM", "06:30 PM", "07:15 PM", "08:00 PM"],
      2: ["05:00 PM", "05:45 PM", "06:30 PM", "07:15 PM", "08:00 PM"],
      3: ["05:00 PM", "05:45 PM", "06:30 PM", "07:15 PM", "08:00 PM"],
      4: ["09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM", "12:30 PM"],
      5: ["09:30 AM", "10:15 AM", "11:00 AM", "11:45 AM", "12:30 PM"],
      6: ["05:30 PM", "06:15 PM", "07:00 PM", "07:45 PM"],
      0: ["10:00 AM", "10:45 AM", "11:30 AM", "12:15 PM"]
    }
  },
  haliya: {
    label: "Haliya, Nalgonda",
    address: "Clinic road area, Haliya, Nalgonda district, Telangana",
    slots: {
      1: [],
      2: [],
      3: [],
      4: ["10:00 AM", "10:45 AM", "11:30 AM", "12:15 PM", "01:00 PM"],
      5: ["10:00 AM", "10:45 AM", "11:30 AM", "12:15 PM", "01:00 PM"],
      6: ["10:00 AM", "11:00 AM", "12:00 PM", "02:00 PM", "03:00 PM"],
      0: ["09:00 AM", "09:45 AM", "10:30 AM", "11:15 AM", "12:00 PM"]
    }
  },
  nereducherla: {
    label: "Nereducherla, Nalgonda",
    address: "Main town area, Nereducherla, Nalgonda district, Telangana",
    slots: {
      1: ["10:30 AM", "11:15 AM", "12:00 PM", "12:45 PM"],
      2: ["10:30 AM", "11:15 AM", "12:00 PM", "12:45 PM"],
      3: ["10:30 AM", "11:15 AM", "12:00 PM", "12:45 PM"],
      4: [],
      5: [],
      6: ["04:30 PM", "05:15 PM", "06:00 PM", "06:45 PM", "07:30 PM"],
      0: ["04:00 PM", "04:45 PM", "05:30 PM", "06:15 PM"]
    }
  }
};

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const modal = document.querySelector("#bookingModal");
const bookingForm = document.querySelector("#bookingForm");
const branchSelect = document.querySelector("#branch");
const dateInput = document.querySelector("#appointmentDate");
const timeSelect = document.querySelector("#appointmentTime");
const slotHint = document.querySelector("#slotHint");
const bookingNote = document.querySelector("#bookingNote");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

function formatDateForInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function openBooking(branchKey) {
  if (branchKey && branches[branchKey]) {
    branchSelect.value = branchKey;
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  updateSlots();

  setTimeout(() => {
    document.querySelector("#patientName").focus();
  }, 80);
}

function prefillConcern(concern) {
  const concernField = document.querySelector("#concern");
  if (concernField && concern) {
    concernField.value = concern;
  }
}

function closeBooking() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function updateSlots() {
  const selectedBranch = branches[branchSelect.value];
  const dateValue = dateInput.value;

  timeSelect.innerHTML = "";

  if (!dateValue) {
    timeSelect.disabled = true;
    timeSelect.append(new Option("Select date first", ""));
    slotHint.textContent = "Select a date to see timings.";
    return;
  }

  const selectedDate = new Date(`${dateValue}T00:00:00`);
  const day = selectedDate.getDay();
  const slots = selectedBranch.slots[day] || [];

  if (!slots.length) {
    timeSelect.disabled = true;
    timeSelect.append(new Option("No slots available", ""));
    slotHint.textContent = `${selectedBranch.label} is closed on ${dayNames[day]}. Please choose another date.`;
    return;
  }

  timeSelect.disabled = false;
  slots.forEach((slot) => timeSelect.append(new Option(slot, slot)));
  slotHint.textContent = `${slots.length} appointment timings available on ${dayNames[day]}.`;
}

function buildWhatsAppMessage(formData) {
  const branch = branches[formData.get("branch")];

  return [
    "New appointment request",
    "",
    `Patient: ${formData.get("patientName")}`,
    `Mobile: ${formData.get("patientPhone")}`,
    `Age: ${formData.get("patientAge")}`,
    `Branch: ${branch.label}`,
    `Address: ${branch.address}`,
    `Date: ${formatDisplayDate(formData.get("appointmentDate"))}`,
    `Time: ${formData.get("appointmentTime")}`,
    `Visit type: ${formData.get("visitType")}`,
    `Concern: ${formData.get("concern")}`,
    "",
    "Please confirm this appointment."
  ].join("\n");
}

function buildAppointmentSummary(formData) {
  const branch = branches[formData.get("branch")];

  return [
    `Patient: ${formData.get("patientName")}`,
    `Mobile: ${formData.get("patientPhone")}`,
    `Age: ${formData.get("patientAge")}`,
    `Branch: ${branch.label}`,
    `Date: ${formatDisplayDate(formData.get("appointmentDate"))}`,
    `Time: ${formData.get("appointmentTime")}`,
    `Visit type: ${formData.get("visitType")}`,
    `Concern: ${formData.get("concern")}`
  ].join("\n");
}

function openGoogleForm(formData) {
  if (!GOOGLE_FORM_URL) {
    alert("Google Form link is not added yet. Create your Google Form, then paste its link in script.js as GOOGLE_FORM_URL.");
    return;
  }

  if (navigator.clipboard) {
    navigator.clipboard.writeText(buildAppointmentSummary(formData)).catch(() => {});
  }

  window.open(GOOGLE_FORM_URL, "_blank", "noopener,noreferrer");
}

function handleBookingSubmit(event) {
  event.preventDefault();

  if (timeSelect.disabled || !timeSelect.value) {
    slotHint.textContent = "Please choose a date with available timings.";
    return;
  }

  const formData = new FormData(bookingForm);
  const bookingMethod = formData.get("bookingMethod");

  if (bookingMethod === "googleForm") {
    openGoogleForm(formData);
    return;
  }

  const message = encodeURIComponent(buildWhatsAppMessage(formData));
  const whatsappUrl = `https://wa.me/${CLINIC_WHATSAPP_NUMBER}?text=${message}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

function updateBookingNote() {
  const method = new FormData(bookingForm).get("bookingMethod");

  if (method === "googleForm") {
    bookingNote.textContent = GOOGLE_FORM_URL
      ? "Google Form opens in a new tab. Your appointment summary is copied so you can paste it if needed."
      : "Google Form option is ready, but the real form link must be added in script.js.";
    return;
  }

  bookingNote.textContent = "WhatsApp opens with a ready message. The patient must tap Send.";
}

function closeMobileMenu() {
  mainNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}

const today = new Date();
const maxDate = new Date();
maxDate.setDate(today.getDate() + 45);
dateInput.min = formatDateForInput(today);
dateInput.max = formatDateForInput(maxDate);
dateInput.value = formatDateForInput(today);

document.querySelectorAll("[data-open-booking]").forEach((button) => {
  button.addEventListener("click", () => {
    closeMobileMenu();
    prefillConcern(button.dataset.concern);
    openBooking();
  });
});

document.querySelectorAll("[data-branch-button]").forEach((button) => {
  button.addEventListener("click", () => {
    openBooking(button.dataset.branchButton);
  });
});

document.querySelectorAll("[data-close-booking]").forEach((button) => {
  button.addEventListener("click", closeBooking);
});

branchSelect.addEventListener("change", updateSlots);
dateInput.addEventListener("change", updateSlots);
bookingForm.addEventListener("submit", handleBookingSubmit);
bookingForm.querySelectorAll("input[name='bookingMethod']").forEach((input) => {
  input.addEventListener("change", updateBookingNote);
});

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) {
    closeBooking();
  }
});

updateSlots();
updateBookingNote();
