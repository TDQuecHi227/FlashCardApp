import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Home from '../pages/Home';
import CourseList from '../pages/Course/CourseList';
import CourseDetail from '../pages/Course/CourseDetail';
import MyCourses from '../pages/Course/MyCourses';
import Profile from '../pages/User/Profile';
import Achievements from '../pages/User/Achievements';
import Community from '../pages/User/Community';

import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';
import ForgotPassword from '../pages/Auth/ForgotPassword';
import PrivacyPolicy from '../pages/Legal/PrivacyPolicy';
import TermsOfService from '../pages/Legal/TermsOfService';
import FlashcardList from '../pages/Flashcard/FlashcardList';
import FlashcardDetail from '../pages/Flashcard/FlashcardDetail';
import StudySession from '../pages/Flashcard/StudySession';
import PaymentSuccess from '../pages/Payment/PaymentSuccess';
import PaymentFailed from '../pages/Payment/PaymentFailed';
import Checkout from '../pages/Payment/Checkout';

// Teacher pages
import TeacherLayout from '../pages/Teacher/TeacherLayout';
import TeacherDashboard from '../pages/Teacher/TeacherDashboard';
import TeacherCourses from '../pages/Teacher/TeacherCourses';
import TeacherCourseContent from '../pages/Teacher/TeacherCourseContent';
import TeacherCreateCourse from '../pages/Teacher/TeacherCreateCourse';
import TeacherCourseDetail from '../pages/Teacher/TeacherCourseDetail';

// Admin pages
import AdminLayout from '../pages/Admin/AdminLayout';
import CourseMonitor from '../pages/Admin/CourseMonitor';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/courses/:id',
        element: <CourseDetail />,
      },
      {
        path: '/courses',
        element: <CourseList />,
      },
      {
        path: '/my-courses',
        element: <MyCourses />,
      },
      {
        path: '/user/profile',
        element: <Profile />,
      },
      {
        path: '/admin/profile',
        element: <Profile />,
      },
      {
        path: '/achievements',
        element: <Achievements />,
      },
      {
        path: '/community',
        element: <Community />,
      },

      {
        path: '/flashcards',
        element: <FlashcardList />,
      },
      {
        path: '/flashcards/:id',
        element: <FlashcardDetail />,
      },
      {
        path: '/flashcards/:id/study',
        element: <StudySession />,
      },
      {
        path: '/payment-success',
        element: <PaymentSuccess />,
      },
      {
        path: '/payment-failed',
        element: <PaymentFailed />,
      },
      {
        path: '/checkout/:courseId',
        element: <Checkout />,
      },
      {
        path: '/privacy-policy',
        element: <PrivacyPolicy />,
      },
      {
        path: '/terms-of-service',
        element: <TermsOfService />,
      },
    ]
  },
  // Teacher routes — separate layout
  {
    path: '/teacher',
    element: <TeacherLayout />,
    children: [
      {
        path: 'dashboard',
        element: <TeacherDashboard />,
      },
      {
        path: 'courses',
        element: <TeacherCourses />,
      },
      {
        path: 'courses/new',
        element: <TeacherCreateCourse />,
      },
      {
        path: 'courses/:id',
        element: <TeacherCourseDetail />,
      },
      {
        path: 'courses/:id/content',
        element: <TeacherCourseContent />,
      },
    ],
  },
  // Admin routes
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        path: 'dashboard',
        element: <div className="p-8"><h1>Tổng quan hệ thống</h1></div>,
      },
      {
        path: 'courses',
        element: <CourseMonitor />,
      },
      // placeholder for others
    ],
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
  }
]);


