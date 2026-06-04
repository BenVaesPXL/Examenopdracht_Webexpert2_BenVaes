import {
  getRooms,
  getRoom,
  getScheduleByRoom,
  getReports,
  createReport,
  updateReportStatus,
  getUsers,
  Room,
  Report,
  Schedule,
} from '../api';

describe('API layer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockFetchResponse = (data: unknown, ok = true, status = 200) => ({
    ok,
    status,
    statusText: ok ? 'OK' : 'Error',
    text: async () => JSON.stringify(data),
  });

  it('getRooms should fetch rooms', async () => {
    const mockRooms: Room[] = [
      { id: 'A101', name: 'Room A101', floor: 1, capacity: 30, type: 'Classroom', building: 'A' },
    ];

    (global.fetch as jest.Mock) = jest.fn().mockResolvedValueOnce(mockFetchResponse(mockRooms));

    const rooms = await getRooms();

    expect(rooms).toEqual(mockRooms);
    expect((global.fetch as jest.Mock)).toHaveBeenCalledWith('http://localhost:3000/rooms', undefined);
  });

  it('getRoom should fetch a single room by id', async () => {
    const mockRoom: Room = { id: 'A101', name: 'Room A101', floor: 1, capacity: 30, type: 'Classroom', building: 'A' };
    (global.fetch as jest.Mock) = jest.fn().mockResolvedValueOnce(mockFetchResponse(mockRoom));

    const room = await getRoom('A101');

    expect(room).toEqual(mockRoom);
    expect((global.fetch as jest.Mock)).toHaveBeenCalledWith('http://localhost:3000/rooms/A101', undefined);
  });

  it('getScheduleByRoom should fetch schedule for a room', async () => {
    const mockSchedule: Schedule[] = [
      { id: 's1', roomId: 'A101', course: 'Math', teacher: 'T1', start: '09:00', end: '10:00', day: 'maandag' },
    ];
    (global.fetch as jest.Mock) = jest.fn().mockResolvedValueOnce(mockFetchResponse(mockSchedule));

    const schedule = await getScheduleByRoom('A101');

    expect(schedule).toEqual(mockSchedule);
    expect((global.fetch as jest.Mock)).toHaveBeenCalledWith('http://localhost:3000/schedule?roomId=A101', undefined);
  });

  it('getReports should fetch reports', async () => {
    const mockReports: Report[] = [
      { id: 'r1', roomId: 'A101', userId: 'u1', type: 'Bug', description: 'Test', status: 'Open', createdAt: new Date().toISOString() },
    ];
    (global.fetch as jest.Mock) = jest.fn().mockResolvedValueOnce(mockFetchResponse(mockReports));

    const reports = await getReports();
    expect(reports).toEqual(mockReports);
    expect((global.fetch as jest.Mock)).toHaveBeenCalledWith('http://localhost:3000/reports', undefined);
  });

  it('createReport should POST with correct payload', async () => {
    const payload = {
      roomId: 'A101',
      userId: 'u1',
      type: 'Bug',
      description: 'Problem',
      status: 'Open' as const,
      createdAt: new Date().toISOString(),
    };
    const mockResponse: Report = { id: 'r1', ...payload };

    (global.fetch as jest.Mock) = jest.fn().mockResolvedValueOnce(mockFetchResponse(mockResponse));

    const created = await createReport(payload);

    expect(created).toEqual(mockResponse);
    expect((global.fetch as jest.Mock)).toHaveBeenCalledWith('http://localhost:3000/reports', expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }));
  });

  it('updateReportStatus should PATCH with status', async () => {
    const updated: Report = { id: 'r1', roomId: 'A101', userId: 'u1', type: 'Bug', description: 'Problem', status: 'In Behandeling', createdAt: new Date().toISOString() };
    (global.fetch as jest.Mock) = jest.fn().mockResolvedValueOnce(mockFetchResponse(updated));

    const res = await updateReportStatus('r1', 'In Behandeling');

    expect(res).toEqual(updated);
    expect((global.fetch as jest.Mock)).toHaveBeenCalledWith('http://localhost:3000/reports/r1', expect.objectContaining({
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'In Behandeling' }),
    }));
  });

  it('getUsers should fetch users', async () => {
    const mockUsers = [{ id: 'u1', name: 'User', email: 'u@example.com', password: 'pwd', role: 'student' }];
    (global.fetch as jest.Mock) = jest.fn().mockResolvedValueOnce(mockFetchResponse(mockUsers));

    const users = await getUsers();
    expect(users).toEqual(mockUsers);
    expect((global.fetch as jest.Mock)).toHaveBeenCalledWith('http://localhost:3000/users', undefined);
  });
});

