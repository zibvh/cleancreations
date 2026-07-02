document.getElementById('reservation-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const submitBtn = document.getElementById('submit-btn');
  const status = document.getElementById('form-status');

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    partySize: Number(form.partySize.value),
    date: form.date.value,
    time: form.time.value,
    notes: form.notes.value.trim(),
  };

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending…';
  status.className = 'form-status';
  status.textContent = '';

  try {
    const res = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Something went wrong.');

    status.className = 'form-status success';
    status.textContent = `Thanks, ${payload.name.split(' ')[0]}! Your request for ${payload.partySize} on ${payload.date} at ${payload.time} has been received. We'll confirm shortly.`;
    form.reset();
  } catch (err) {
    status.className = 'form-status error';
    status.textContent = err.message || 'Could not submit your reservation. Please try again.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Request Reservation';
  }
});
