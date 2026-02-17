import React from "react";

const Footer = () => {
  return (
    <div className="bg-primary-800 pt-5 text-white">
      <div className="text-center font-light px-6 pb-2">
        ICTE Management System
      </div>
      <div className="bg-primary-900 flex flex-row items-center justify-between gap-3 w-full px-6 pb-6 pt-2">
        <span>
          Rwanda Basic Education Board @ copyright {new Date().getFullYear()}
        </span>
      </div>
    </div>
  );
};

export default Footer;
