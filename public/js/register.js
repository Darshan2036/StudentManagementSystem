document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  const alertBox = document.getElementById('registerAlert');
  const submitBtn = document.getElementById('submitBtn');

  // Clear invalid styling as soon as the user edits a field
  form.querySelectorAll('input, select').forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('is-invalid');
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAlert(alertBox);
    clearFieldErrors(form);

    const formData = new FormData(form);
    const studentData = {
      name: (formData.get('name') || '').trim(),
      email: (formData.get('email') || '').trim(),
      mobile: (formData.get('mobile') || '').trim(),
      department: (formData.get('department') || '').trim(),
      year: (formData.get('year') || '').trim()
    };

    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML =
      '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Registering...';

    try {
      const { ok, payload } = await apiRequest('/api/students', {
        method: 'POST',
        body: JSON.stringify(studentData)
      });

      if (!ok) {
        if (payload.errors) {
          applyFieldErrors(form, payload.errors);
        }
        showAlert(
          alertBox,
          'danger',
          payload.message || 'Unable to register student. Please check your input.'
        );
        return;
      }

      form.reset();
      showAlert(
        alertBox,
        'success',
        payload.message || 'Student registered successfully!',
        ' <a href="/students.html" class="alert-link ms-1">View Student List &rarr;</a>'
      );
    } catch {
      showAlert(
        alertBox,
        'danger',
        'Network error: Could not connect to the server. Please try again.'
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
});
