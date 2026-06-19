import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Home from '../pages/Home';
import CourseList from '../pages/Course/CourseList';
import CourseDetail from '../pages/Course/CourseDetail';
import MyCourses from '../pages/Course/MyCourses';
import Profile from '../pages/User/Profile';
import Achievements from '../pages/User/Achievements';
import Community from '../pages/User/Community';
import Explore from '../pages/User/Explore';
import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';
import ForgotPassword from '../pages/Auth/ForgotPassword';
import FlashcardList from '../pages/Flashcard/FlashcardList';
import FlashcardDetail from '../pages/Flashcard/FlashcardDetail';
import StudySession from '../pages/Flashcard/StudySession';
import PaymentSuccess from '../pages/Payment/PaymentSuccess';
import PaymentFailed from '../pages/Payment/PaymentFailed';
import Checkout from '../pages/Payment/Checkout';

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
        path: '/explore',
        element: <Explore />,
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
    ]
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
