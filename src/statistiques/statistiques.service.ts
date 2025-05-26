import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class StatistiquesService {
  constructor(private prisma: PrismaService) {}

  async getAllProfessorsStatistics(search?: string) {
    const whereClause = search
      ? {
          OR: [
            { lastName: { contains: search.toLowerCase() } },
            { firstName: { contains: search.toLowerCase() } },
          ],
        }
      : {};

    const professors = await this.prisma.user.findMany({
      where: {
        ...whereClause,
        role: {
          some: { name: 'Professeur' },
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    const filteredProfessors = search
      ? professors.filter(
          (prof) =>
            prof.firstName.toLowerCase().includes(search.toLowerCase()) ||
            prof.lastName.toLowerCase().includes(search.toLowerCase()),
        )
      : professors;

    const professorsWithStats = await Promise.all(
      filteredProfessors.map(async (professor) => {
        const totalHours = await this.getProfessorhoursSession(professor.id);
        const coursesByClass = await this.getProfessorSessionsClasses(
          professor.id,
        );
        const absenceHours = await this.getAbsenceProfessor(professor.id);
        const hoursByGroup = await this.getGroupedByGroupId(professor.id);

        return {
          ...professor,
          statistics: {
            totalHours,
            absenceHours,
            coursesByClass,
            hoursByGroup,
          },
        };
      }),
    );

    return professorsWithStats;
  }

  async getProfessorStatistics(professorId: string) {
    const professor = await this.prisma.user.findUnique({
      where: { id: professorId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    if (!professor) {
      return null;
    }

    const totalHours = await this.getProfessorhoursSession(professorId);
    const coursesByClass = await this.getProfessorSessionsClasses(professorId);
    const absenceHours = await this.getAbsenceProfessor(professorId);
    const hoursByGroup = await this.getGroupedByGroupId(professorId);

    return {
      ...professor,
      statistics: {
        totalHours,
        absenceHours,
        coursesByClass,
        hoursByGroup,
      },
    };
  }

  async getProfessorhoursSession(teacherId: string): Promise<number> {
    const sessions = await this.prisma.schedule.findMany({
      where: {
        teacherId,
      },
    });

    const numberOfCourses = sessions.length;
    const totalHours = numberOfCourses * 2;

    return totalHours;
  }

  async getProfessorSessionsClasses(
    teacherId: string,
  ): Promise<{ title: string; hours: number }[]> {
    const sessions = await this.prisma.schedule.findMany({
      where: { teacherId },
    });

    const grouped = sessions.reduce(
      (acc, session) => {
        const key = session.courseName.split(' ').slice(0, 2).join(' ');
        if (!acc[key]) {
          acc[key] = 0;
        }
        acc[key] += 2;
        return acc;
      },
      {} as Record<string, number>,
    );

    const result = Object.entries(grouped).map(([title, hours]) => ({
      title,
      hours,
    }));

    return result;
  }

  async getGroupedByGroupId(
    teacherId: string,
  ): Promise<{ groupId: number; groupName: string; hours: number }[]> {
    const sessions = await this.prisma.schedule.findMany({
      where: { teacherId },
      select: {
        groupId: true,
      },
    });

    const groupIds = [...new Set(sessions.map((session) => session.groupId))];

    const groups = await this.prisma.group.findMany({
      where: {
        id: {
          in: groupIds,
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    const groupNameMap = new Map(groups.map((group) => [group.id, group.name]));

    const grouped = sessions.reduce(
      (acc, session) => {
        const key = session.groupId;
        if (!acc[key]) {
          acc[key] = 0;
        }
        acc[key] += 2;
        return acc;
      },
      {} as Record<number, number>,
    );

    const result = Object.entries(grouped).map(([groupId, hours]) => {
      const numericId = Number(groupId);
      return {
        groupId: numericId,
        groupName: groupNameMap.get(numericId) || 'Groupe inconnu',
        hours,
      };
    });

    return result;
  }

  async getAbsenceProfessor(userId: string): Promise<number> {
    const sessions = await this.prisma.absence.findMany({
      where: { userId },
    });

    const numberOfCourses = sessions.length;
    const totalHours = numberOfCourses * 2;

    return totalHours;
  }

  async getAllRoomsStatistics() {
    // Récupérer toutes les salles
    const rooms = await this.prisma.room.findMany({
      select: {
        id: true,
        name: true,
        type: true,
      },
    });

    const roomsWithStats = await Promise.all(
      rooms.map(async (room) => {
        const totalHours = await this.getRoomTotalHours(room.id);
        const hoursByGroup = await this.getRoomHoursByGroup(room.id);
        const hoursByTeacher = await this.getRoomHoursByTeacher(room.id);

        return {
          ...room,
          statistics: {
            totalHours,
            hoursByGroup,
            hoursByTeacher,
          },
        };
      }),
    );

    return roomsWithStats;
  }

  async getRoomStatistics(roomId: number) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      select: {
        id: true,
        name: true,
        type: true,
      },
    });

    if (!room) {
      return null;
    }

    const totalHours = await this.getRoomTotalHours(roomId);
    const hoursByGroup = await this.getRoomHoursByGroup(roomId);
    const hoursByTeacher = await this.getRoomHoursByTeacher(roomId);

    return {
      ...room,
      statistics: {
        totalHours,
        hoursByGroup,
        hoursByTeacher,
      },
    };
  }

  // Méthode pour calculer le nombre total d'heures d'utilisation d'une salle
  async getRoomTotalHours(roomId: number): Promise<number> {
    const sessions = await this.prisma.schedule.findMany({
      where: { roomId },
    });

    const numberOfSessions = sessions.length;
    return numberOfSessions * 2;
  }

  async getRoomHoursByGroup(
    roomId: number,
  ): Promise<{ groupId: number; groupName: string; hours: number }[]> {
    const sessions = await this.prisma.schedule.findMany({
      where: { roomId },
      select: {
        groupId: true,
      },
    });

    const groupIds = [...new Set(sessions.map((session) => session.groupId))];

    // Récupérer les infos des groupes
    const groups = await this.prisma.group.findMany({
      where: {
        id: {
          in: groupIds,
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    const groupNameMap = new Map(groups.map((group) => [group.id, group.name]));

    const grouped = sessions.reduce(
      (acc, session) => {
        const key = session.groupId;
        if (!acc[key]) {
          acc[key] = 0;
        }
        acc[key] += 2;
        return acc;
      },
      {} as Record<number, number>,
    );

    const result = Object.entries(grouped).map(([groupId, hours]) => {
      const numericId = Number(groupId);
      return {
        groupId: numericId,
        groupName: groupNameMap.get(numericId) || 'Groupe inconnu',
        hours,
      };
    });

    return result.sort((a, b) => b.hours - a.hours);
  }

  async getRoomHoursByTeacher(
    roomId: number,
  ): Promise<{ teacherId: string; teacherName: string; hours: number }[]> {
    const sessions = await this.prisma.schedule.findMany({
      where: { roomId },
      select: {
        teacherId: true,
      },
    });

    const teacherIds = [
      ...new Set(sessions.map((session) => session.teacherId)),
    ];

    if (teacherIds.length === 0) {
      return [];
    }

    const allUsers = await this.prisma.user.findMany({
      where: {
        id: {
          in: teacherIds.filter((id) => id !== null), // Filtrer les null pour éviter les erreurs
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });

    const teachers = allUsers.filter(
      (user) =>
        Array.isArray(user.role) &&
        user.role.some((role) => role.name === 'TEACHER'),
    );

    const teacherNameMap = new Map(
      teachers.map((teacher) => [
        teacher.id,
        `${teacher.firstName} ${teacher.lastName}`,
      ]),
    );

    const grouped = sessions.reduce(
      (acc, session) => {
        const key = session.teacherId;
        if (!acc[key]) {
          acc[key] = 0;
        }
        acc[key] += 2;
        return acc;
      },
      {} as Record<number, number>,
    );

    const result = Object.entries(grouped).map(([teacherId, hours]) => {
      const numericId = teacherId;
      return {
        teacherId: numericId,
        teacherName: teacherNameMap.get(numericId) || 'Enseignant inconnu',
        hours,
      };
    });

    return result.sort((a, b) => b.hours - a.hours);
  }
}
