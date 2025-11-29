'use client';

import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(/backgrounds/landing-bg.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      {/* Gradient overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(135deg, rgba(30, 60, 114, 0.3) 0%, rgba(42, 82, 152, 0.3) 100%)',
        zIndex: 0
      }} />

      {/* Content */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        textAlign: 'center',
        color: 'white',
        maxWidth: '600px',
        padding: '40px 20px'
      }}>
        {/* Logo and Title */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(255, 255, 255, 0.2)',
            padding: '20px',
            borderRadius: '50%',
            marginBottom: '24px',
            backdropFilter: 'blur(10px)'
          }}>
            <img
              src="backgrounds/Pangasinan_State_University_logo.png"
              alt="University Logo"
              style={{ width: 80, height: 80 }}
            />
          </div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 700,
            margin: '0 0 16px 0',
            lineHeight: 1.2
          }}>
            Welcome to <span style={{ background: 'linear-gradient(120deg, #fff 0%, rgba(255,255,255,0.8) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>GrandPass</span>
          </h1>
          <p style={{
            fontSize: '18px',
            margin: '0',
            opacity: 0.9,
            fontWeight: 300
          }}>
            Secure Visitor Management System
          </p>
        </div>

        {/* Description */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px)',
          padding: '32px',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          marginBottom: '40px'
        }}>
          <p style={{
            fontSize: '16px',
            margin: '0 0 16px 0',
            lineHeight: 1.6,
            opacity: 0.95
          }}>
            Register your visit in seconds. Our smart system ensures secure and efficient check-ins.
          </p>
          <p style={{
            fontSize: '14px',
            margin: 0,
            opacity: 0.8
          }}>
            Get your visitor pass immediately upon registration.
          </p>
        </div>

        {/* CTA Button */}
        <Link
          href="/registration"
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
            color: '#1e3c72',
            padding: '16px 48px',
            borderRadius: '12px',
            fontSize: '18px',
            fontWeight: 700,
            textDecoration: 'none',
            transition: 'all 0.3s ease',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
            cursor: 'pointer'
          }}
          onMouseEnter={e => {
            (e.target as any).style.transform = 'translateY(-3px)';
            (e.target as any).style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.3)';
          }}
          onMouseLeave={e => {
            (e.target as any).style.transform = 'translateY(0)';
            (e.target as any).style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.2)';
          }}
        >
          Register Now →
        </Link>

        {/* Footer info */}
        <div style={{
          marginTop: '48px',
          fontSize: '14px',
          opacity: 0.7
        }}>
          <p style={{ margin: '8px 0' }}>✓ Fast and Secure</p>
          <p style={{ margin: '8px 0' }}>✓ Instant Pass Generation</p>
          <p style={{ margin: '8px 0' }}>✓ 24/7 Access</p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
}
