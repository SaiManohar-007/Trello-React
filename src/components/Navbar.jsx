import React from 'react';
import { Link } from 'react-router-dom';


const Navbar = () => {
  return (
    <div className='bg-black/80'>
      <div className='text-white font-bold px-18 py-3  w-[5%]'><Link to="/boards">

        Trello</Link></div>
    </div>
  );
};

export default Navbar;