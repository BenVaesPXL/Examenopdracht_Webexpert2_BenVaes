const BASE_URL = 'http://localhost:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${BASE_URL}${path}`, options);
    const text = await response.text();

    let body: unknown = null;
    if (text) {
        try {
            body = JSON.parse(text);
        } catch {
            body = text;
        }
    }

    if (!response.ok) {
        const error: any = new Error(
            typeof body === 'object' && body && 'message' in body
                ? String((body as { message?: unknown }).message)
                : response.statusText || 'API Error'
        );
        error.status = response.status;
        error.statusText = response.statusText;
        error.body = body;
        throw error;
    }

    return body as T;
}

export interface Room {
    id: string;
    name: string;
    floor: number;
    capacity: number;
    type: string;
    building: string;
}

export interface Schedule {
    id: string;
    roomId: string;
    course: string;
    teacher: string;
    start: string;
    end: string;
    day: string;
}

export type ReportStatus = 'Open' | 'In Behandeling' | 'Opgelost';

export interface Report {
    id?: string;
    roomId: string;
    userId: string;
    type: string;
    description: string;
    status: ReportStatus;
    createdAt: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    role: string;
}

export const getRooms = async (): Promise<Room[]> => {
    return request<Room[]>('/rooms');
};

export const getRoom = async (id: string): Promise<Room> => {
    return request<Room>(`/rooms/${id}`);
};

export const getScheduleByRoom = async (roomId: string): Promise<Schedule[]> => {
    return request<Schedule[]>(`/schedule?roomId=${encodeURIComponent(roomId)}`);
};

export const getReports = async (): Promise<Report[]> => {
    return request<Report[]>('/reports');
};

export const createReport = async (report: Omit<Report, 'id'>): Promise<Report> => {
    return request<Report>('/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(report),
    });
};

export const updateReportStatus = async (id: string, status: ReportStatus): Promise<Report> => {
    return request<Report>(`/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
    });
};

export const getUsers = async (): Promise<User[]> => {
    return request<User[]>('/users');
};