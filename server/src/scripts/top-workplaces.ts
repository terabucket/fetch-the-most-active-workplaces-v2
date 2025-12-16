interface Workplace {
  id: number;
  name: string;
  status: number;
  location: string;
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
    // Fetch workplaces
    let workplacesUrl = "http://localhost:3000/workplaces";
    let workplaces: Workplace[] = [];
    do {
      const workplacesRes = await fetch(workplacesUrl);
      const workplacesData: {data: Workplace[], links: {next?: string}} = await workplacesRes.json();
      workplacesUrl = workplacesData.links?.next ? workplacesData.links.next : '';
      workplaces = [...workplaces, ...workplacesData.data];
    } while (workplacesUrl);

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
    const workplaceShiftsCount: Record<number, number> = {};
    for (const shift of shifts) {
      if (shift.cancelledAt === null) {
        workplaceShiftsCount[shift.workplaceId] = (workplaceShiftsCount[shift.workplaceId] || 0) + 1;
      }
    }

    // Map each workplace to { name, shifts } for sorting
    const workplaceStats = workplaces.map((w) => ({
      name: w.name,
      shifts: workplaceShiftsCount[w.id] || 0,
    }));

    // Sort descending by shifts, take top 3
    workplaceStats.sort((a, b) => b.shifts - a.shifts);
    const topThree = workplaceStats.slice(0, 3);

    // Output in JSON format
    console.log(JSON.stringify(topThree, null, 2));
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();