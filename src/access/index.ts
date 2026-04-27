import type { Access, FieldAccess } from 'payload';

export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin';

export const isAdminFieldLevel: FieldAccess = ({ req: { user } }) =>
  user?.role === 'admin';

export const isAdminOrEditor: Access = ({ req: { user } }) =>
  user?.role === 'admin' || user?.role === 'editor';

export const isAdminOrSelf: Access = ({ req: { user }, id }) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return user.id === id;
};

export const publishedOnly: Access = ({ req: { user } }) => {
  if (user) return true;
  return {
    _status: { equals: 'published' },
  };
};

export const anyone: Access = () => true;
