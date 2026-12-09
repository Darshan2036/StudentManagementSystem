document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.getElementById('studentsTableBody');
  const studentCountBadge = document.getElementById('studentCountBadge');
  const alertBox = document.getElementById('studentsAlert');
  const searchInput = document.getElementById('searchInput');
  const yearFilter = document.getElementById('yearFilter');
  const refreshBtn = document.getElementById('refreshBtn');

  // Edit modal elements
  const editModalEl = document.getElementById('editStudentModal');
  const editModal = new bootstrap.Modal(editModalEl);
  const editForm = document.getElementById('editStudentForm');
  const editAlertBox = document.getElementById('editModalAlert');
  const saveEditBtn = document.getElementById('saveEditBtn');

  // Delete modal elements
  const deleteModalEl = document.getElementById('deleteStudentModal');
  const deleteModal = new bootstrap.Modal(deleteModalEl);
  const deleteStudentNameEl = document.getElementById('deleteStudentName');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

  let allStudents = [];
  let pendingDeleteId = null;

  function getYearBadgeClass(year) {
    const map = {
      '1st Year': 'bg-info-subtle text-info-emphasis',
      '2nd Year': 'bg-primary-subtle text-primary-emphasis',
      '3rd Year': 'bg-warning-subtle text-warning-emphasis',
      '4th Year': 'bg-success-subtle text-success-emphasis'
    };
    return map[year] || 'bg-secondary-subtle text-secondary-emphasis';
  }

  function renderStudents() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedYear = yearFilter.value;

    const filtered = allStudents.filter((student) => {
      const matchesYear = !selectedYear || student.year === selectedYear;
      const matchesQuery =
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.mobile.toLowerCase().includes(query) ||
        student.department.toLowerCase().includes(query);
      return matchesYear && matchesQuery;
    });

    studentCountBadge.textContent = `${filtered.length} of ${allStudents.length} Students`;

    if (allStudents.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-5 text-muted">
            <p class="mb-2 fw-semibold">No students registered yet.</p>
            <a href="/register.html" class="btn btn-primary btn-sm">Register First Student</a>
          </td>
        </tr>
      `;
      return;
    }

    if (filtered.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-4 text-muted">
            No students match your search or filter criteria.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = filtered
      .map(
        (student, index) => {
          const studentId = student.id || student._id;
          return `
          <tr>
            <td class="text-muted fw-semibold">${index + 1}</td>
            <td class="fw-semibold">${escapeHtml(student.name)}</td>
            <td><a href="mailto:${escapeHtml(student.email)}" class="text-decoration-none">${escapeHtml(student.email)}</a></td>
            <td>${escapeHtml(student.mobile)}</td>
            <td>${escapeHtml(student.department)}</td>
            <td>
              <span class="badge rounded-pill year-badge ${getYearBadgeClass(student.year)}">
                ${escapeHtml(student.year)}
              </span>
            </td>
            <td class="text-end text-nowrap">
              <button
                type="button"
                class="btn btn-outline-primary btn-sm me-1 btn-edit"
                data-id="${escapeHtml(studentId)}"
              >
                Edit
              </button>
              <button
                type="button"
                class="btn btn-outline-danger btn-sm btn-delete"
                data-id="${escapeHtml(studentId)}"
              >
                Delete
              </button>
            </td>
          </tr>
        `;
        }
      )
      .join('');
  }

  async function loadStudents() {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-4 text-muted">
          <div class="spinner-border spinner-border-sm me-2" role="status"></div>
          Loading students...
        </td>
      </tr>
    `;

    try {
      const { ok, payload } = await apiRequest('/api/students');
      if (!ok) {
        throw new Error(payload.message || 'Failed to fetch students.');
      }
      allStudents = Array.isArray(payload.data) ? payload.data : [];
      renderStudents();
    } catch (error) {
      allStudents = [];
      renderStudents();
      showAlert(alertBox, 'danger', error.message || 'Could not load students from the server.');
    }
  }

  // Event delegation for Edit and Delete buttons
  tableBody.addEventListener('click', (event) => {
    const editBtn = event.target.closest('.btn-edit');
    if (editBtn) {
      const student = allStudents.find((item) => (item.id || item._id) === editBtn.dataset.id);
      if (!student) return;

      clearAlert(editAlertBox);
      clearFieldErrors(editForm);

      editForm.elements.id.value = student.id || student._id;
      editForm.elements.name.value = student.name;
      editForm.elements.email.value = student.email;
      editForm.elements.mobile.value = student.mobile;
      editForm.elements.department.value = student.department;
      editForm.elements.year.value = student.year;
      editModal.show();
      return;
    }

    const deleteBtn = event.target.closest('.btn-delete');
    if (deleteBtn) {
      const student = allStudents.find((item) => (item.id || item._id) === deleteBtn.dataset.id);
      if (!student) return;

      pendingDeleteId = student.id || student._id;
      deleteStudentNameEl.textContent = `${student.name} (${student.email})`;
      deleteModal.show();
    }
  });

  // Clear invalid state when typing in edit form
  editForm.querySelectorAll('input, select').forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('is-invalid');
    });
  });

  // Save edited student
  editForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAlert(editAlertBox);
    clearFieldErrors(editForm);

    const id = editForm.elements.id.value;
    const updatedData = {
      name: editForm.elements.name.value.trim(),
      email: editForm.elements.email.value.trim(),
      mobile: editForm.elements.mobile.value.trim(),
      department: editForm.elements.department.value.trim(),
      year: editForm.elements.year.value.trim()
    };

    const originalText = saveEditBtn.textContent;
    saveEditBtn.disabled = true;
    saveEditBtn.textContent = 'Saving...';

    try {
      const { ok, payload } = await apiRequest(`/api/students/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(updatedData)
      });

      if (!ok) {
        if (payload.errors) {
          applyFieldErrors(editForm, payload.errors);
        }
        showAlert(editAlertBox, 'danger', payload.message || 'Failed to update student.');
        return;
      }

      editModal.hide();
      showAlert(alertBox, 'success', payload.message || 'Student updated successfully!');
      await loadStudents();
    } catch {
      showAlert(editAlertBox, 'danger', 'Network error: Could not update student.');
    } finally {
      saveEditBtn.disabled = false;
      saveEditBtn.textContent = originalText;
    }
  });

  // Confirm delete student
  confirmDeleteBtn.addEventListener('click', async () => {
    if (!pendingDeleteId) return;

    const originalText = confirmDeleteBtn.textContent;
    confirmDeleteBtn.disabled = true;
    confirmDeleteBtn.textContent = 'Deleting...';

    try {
      const { ok, payload } = await apiRequest(
        `/api/students/${encodeURIComponent(pendingDeleteId)}`,
        { method: 'DELETE' }
      );

      deleteModal.hide();

      if (!ok) {
        showAlert(alertBox, 'danger', payload.message || 'Failed to delete student.');
        return;
      }

      showAlert(alertBox, 'success', payload.message || 'Student deleted successfully!');
      await loadStudents();
    } catch {
      deleteModal.hide();
      showAlert(alertBox, 'danger', 'Network error: Could not delete student.');
    } finally {
      pendingDeleteId = null;
      confirmDeleteBtn.disabled = false;
      confirmDeleteBtn.textContent = originalText;
    }
  });

  searchInput.addEventListener('input', renderStudents);
  yearFilter.addEventListener('change', renderStudents);
  refreshBtn.addEventListener('click', () => {
    clearAlert(alertBox);
    loadStudents();
  });

  loadStudents();
});
