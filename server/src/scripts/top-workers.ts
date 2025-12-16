interface Worker {
  id: number;
  name: string;
  status: number;
}

interface Shift {
  id: number;
  createdAt: string;
  startAt: string;
  endAt: string;
  jobType: string;
  workplaceId: number;
  workerId: number | null;
  cancelledAt: string | null;
}

(async () => {
  try {
    // Fetch workers
    // Fetch workplaces
    let workersUrl = "http://localhost:3000/workers";
    let workers: Worker[] = [];
    do {
      const workersRes = await fetch(workersUrl);
      const workersData: {data: Worker[], links: {next?: string}} = await workersRes.json();
      workersUrl = workersData.links?.next ? workersData.links.next : '';
      workers = [...workers, ...workersData.data];
    } while (workersUrl);

    // Fetch shifts
    let shiftsUrl = "http://localhost:3000/shifts";
    let shifts: Shift[] = [];
    do {
      const shiftsRes = await fetch(shiftsUrl);
      const shiftsData: {data: Shift[], links: {next?: string}} = await shiftsRes.json();
      shiftsUrl = shiftsData.links?.next ? shiftsData.links.next : '';
      shifts = [...shifts, ...shiftsData.data];
    } while (shiftsUrl);

    // Count completed shifts (cancelledAt === null)
    const workerShiftsCount: Record<number, number> = {};
    for (const shift of shifts) {
      if (shift.cancelledAt === null && shift.workerId) {
        workerShiftsCount[shift.workerId] = (workerShiftsCount[shift.workerId] || 0) + 1;
      }
    }

    // Map each worker to { name, shifts } for sorting
    const workerStats = workers.map((w) => ({
      name: w.name,
      shifts: workerShiftsCount[w.id] || 0,
    }));

    // Sort descending by shifts, take top 3
    workerStats.sort((a, b) => b.shifts - a.shifts);
    const topThree = workerStats.slice(0, 3);

    // Output in JSON format
    console.log(JSON.stringify(topThree, null, 2));
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();