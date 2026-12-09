document.addEventListener('DOMContentLoaded', async () => {
  const totalEl = document.getElementById('statTotalStudents');
  const departmentsEl = document.getElementById('statDepartments');
  const latestEl = document.getElementById('statLatestStudent');

  try {
    const { ok, payload } = await apiRequest('/api/students');
    if (!ok || !Array.isArray(payload.data)) {
      throw new Error('Could not load summary.');
    }

    const students = payload.data;
    const uniqueDepartments = new Set(students.map((s) => s.department));
    const latestStudent = students[0];

    totalEl.textContent = students.length;
    departmentsEl.textContent = uniqueDepartments.size;
    latestEl.textContent = latestStudent ? latestStudent.name : 'No records yet';
  } catch {
    totalEl.textContent = '--';
    departmentsEl.textContent = '--';
    latestEl.textContent = 'Unavailable';
  }
});
