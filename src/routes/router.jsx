import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router-dom';

import Home from '../pages/Home';
import Landing from '../pages/Landing';
import Boards from '../components/Boards';
import SingleBoard from '../components/Board/SingleBoard/SingleBoard';

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Home />}>
      <Route index element={<Landing />} />
      <Route path="boards" element={<Boards />} />
      <Route path="boards/:id" element={<SingleBoard />} />
    </Route>,
  ),
);

export default router;
