import { Role } from '../generated/prisma/index.js';

const allRoles = {
    [Role.USER]: ['search', 'manageOwnSearches'],
    [Role.ADMIN]: ['getUsers', 'manageUsers', 'search', 'manageOwnSearches']
};

export const roles = Object.keys(allRoles);
export const roleRights = new Map(Object.entries(allRoles));
