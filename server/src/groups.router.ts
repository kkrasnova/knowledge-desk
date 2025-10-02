import { Router, Request, Response } from 'express';
import { Group, Subject } from './types';
import { generateId } from './utils';

const router = Router();

// Mock data storage
let groups: Group[] = [
  {
    id: '1',
    name: 'Група 1',
    description: 'Основна група студентів',
    adminId: 'admin',
    adminName: 'Administrator',
    students: ['student1', 'student2', 'student3'],
    subjects: ['Math', 'Programming', 'Economics'],
    createdAt: new Date().toISOString(),
    isActive: true
  }
];

let subjects: Subject[] = [
  {
    id: '1',
    name: 'Математика',
    description: 'Вища математика',
    groupId: '1',
    createdBy: 'admin',
    createdAt: new Date().toISOString(),
    isActive: true
  },
  {
    id: '2',
    name: 'Програмування',
    description: 'Основи програмування',
    groupId: '1',
    createdBy: 'admin',
    createdAt: new Date().toISOString(),
    isActive: true
  }
];

// GET /groups - Get all groups (admin only)
router.get('/', (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    res.json(groups.filter(group => group.isActive));
  } catch (error) {
    console.error('Error fetching groups:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /groups - Create new group (admin only)
router.post('/', (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    const { name, description, students, subjects: groupSubjects } = req.body;

    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' });
    }

    const newGroup: Group = {
      id: generateId(),
      name,
      description,
      adminId: req.user.username,
      adminName: req.user.username,
      students: students || [],
      subjects: groupSubjects || [],
      createdAt: new Date().toISOString(),
      isActive: true
    };

    groups.push(newGroup);
    res.status(201).json(newGroup);
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /groups/:id - Update group (admin only)
router.put('/:id', (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    const groupId = req.params.id;
    const groupIndex = groups.findIndex(g => g.id === groupId);

    if (groupIndex === -1) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const { name, description, students, subjects: groupSubjects } = req.body;

    groups[groupIndex] = {
      ...groups[groupIndex],
      name: name || groups[groupIndex].name,
      description: description || groups[groupIndex].description,
      students: students || groups[groupIndex].students,
      subjects: groupSubjects || groups[groupIndex].subjects
    };

    res.json(groups[groupIndex]);
  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /groups/:id - Delete group (admin only)
router.delete('/:id', (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    const groupId = req.params.id;
    const groupIndex = groups.findIndex(g => g.id === groupId);

    if (groupIndex === -1) {
      return res.status(404).json({ error: 'Group not found' });
    }

    groups[groupIndex].isActive = false;
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /groups/:id/students - Get students in group
router.get('/:id/students', (req: Request, res: Response) => {
  try {
    const groupId = req.params.id;
    const group = groups.find(g => g.id === groupId && g.isActive);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check if user has access to this group
    if (req.user?.role !== 'admin' && !group.students.includes(req.user?.username || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(group.students);
  } catch (error) {
    console.error('Error fetching group students:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /groups/:id/students - Add student to group (admin only)
router.post('/:id/students', (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    const groupId = req.params.id;
    const { studentUsername } = req.body;

    if (!studentUsername) {
      return res.status(400).json({ error: 'Student username is required' });
    }

    const groupIndex = groups.findIndex(g => g.id === groupId && g.isActive);
    if (groupIndex === -1) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!groups[groupIndex].students.includes(studentUsername)) {
      groups[groupIndex].students.push(studentUsername);
    }

    res.json(groups[groupIndex]);
  } catch (error) {
    console.error('Error adding student to group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /groups/:id/students/:studentUsername - Remove student from group (admin only)
router.delete('/:id/students/:studentUsername', (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    const groupId = req.params.id;
    const studentUsername = req.params.studentUsername;

    const groupIndex = groups.findIndex(g => g.id === groupId && g.isActive);
    if (groupIndex === -1) {
      return res.status(404).json({ error: 'Group not found' });
    }

    groups[groupIndex].students = groups[groupIndex].students.filter(
      student => student !== studentUsername
    );

    res.json(groups[groupIndex]);
  } catch (error) {
    console.error('Error removing student from group:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /subjects - Get subjects for user's groups
router.get('/subjects', (req: Request, res: Response) => {
  try {
    let userSubjects: Subject[] = [];

    if (req.user?.role === 'admin') {
      // Admin can see all subjects
      userSubjects = subjects.filter(subject => subject.isActive);
    } else {
      // Students can only see subjects from their groups
      const userGroups = groups.filter(
        group => group.isActive && group.students.includes(req.user?.username || '')
      );
      const groupIds = userGroups.map(group => group.id);
      userSubjects = subjects.filter(
        subject => subject.isActive && groupIds.includes(subject.groupId)
      );
    }

    res.json(userSubjects);
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /subjects - Create new subject (admin only)
router.post('/subjects', (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    const { name, description, groupId } = req.body;

    if (!name || !description || !groupId) {
      return res.status(400).json({ error: 'Name, description, and groupId are required' });
    }

    const newSubject: Subject = {
      id: generateId(),
      name,
      description,
      groupId,
      createdBy: req.user.username,
      createdAt: new Date().toISOString(),
      isActive: true
    };

    subjects.push(newSubject);

    // Add subject to group
    const groupIndex = groups.findIndex(g => g.id === groupId && g.isActive);
    if (groupIndex !== -1) {
      if (!groups[groupIndex].subjects.includes(name)) {
        groups[groupIndex].subjects.push(name);
      }
    }

    res.status(201).json(newSubject);
  } catch (error) {
    console.error('Error creating subject:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
