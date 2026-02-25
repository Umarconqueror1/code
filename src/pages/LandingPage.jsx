import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && user) {
            navigate('/dashboard');
        }
    }, [user, loading, navigate]);
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
            <nav className="fixed w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Sermuno
                            </span>
                        </div>
                        <div className="hidden md:flex items-center space-x-8">
                            <a href="#features" className="text-gray-600 hover:text-blue-600 transition-colors">Features</a>
                            <a href="#pricing" className="text-gray-600 hover:text-blue-600 transition-colors">Pricing</a>
                            <a href="#about" className="text-gray-600 hover:text-blue-600 transition-colors">About</a>
                            <Link
                                to="/login"
                                className="px-5 py-2.5 rounded-full bg-black text-white hover:bg-gray-800 transition-all transform hover:scale-105 font-medium text-sm"
                            >
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-tight">
                        Customer support, <br />
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            reimagined.
                        </span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-xl text-gray-600 mb-12 leading-relaxed">
                        Sermuno brings all your customer conversations into one shared inbox.
                        Collaborate seamlessly, respond faster, and delight your customers properly.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <Link
                            to="/signup"
                            className="w-full sm:w-auto px-8 py-4 rounded-full bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30 transform hover:-translate-y-1"
                        >
                            Start Free Trial
                        </Link>
                        <Link
                            to="/demo"
                            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-gray-700 border border-gray-200 font-semibold text-lg hover:bg-gray-50 transition-all hover:border-gray-300"
                        >
                            View Demo
                        </Link>
                    </div>
                </div>

                {/* Decorative background elements */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
                    <div className="absolute top-20 left-1/4 w-72 h-72 bg-purple-300/30 rounded-full blur-3xl mix-blend-multiply filter opacity-70 animate-blob"></div>
                    <div className="absolute top-20 right-1/4 w-72 h-72 bg-blue-300/30 rounded-full blur-3xl mix-blend-multiply filter opacity-70 animate-blob animation-delay-2000"></div>
                    <div className="absolute -bottom-32 left-1/3 w-72 h-72 bg-indigo-300/30 rounded-full blur-3xl mix-blend-multiply filter opacity-70 animate-blob animation-delay-4000"></div>
                </div>
            </div>

            {/* Features Grid */}
            <div className="py-24 bg-white" id="features">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl font-bold mb-4">Everything you need to scale support</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Powerful features designed to help your team work together and close tickets faster.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                title: 'Shared Inbox',
                                desc: 'Manage all your email accounts in one unified interface. Never miss a customer message again.',
                                icon: '📬'
                            },
                            {
                                title: 'Real-time Collaboration',
                                desc: 'See who is viewing a ticket, add internal notes, and avoid duplicate replies with collision detection.',
                                icon: '👥'
                            },
                            {
                                title: 'Automated Workflows',
                                desc: 'Automate repetitive tasks like assigning tickets, tagging, and setting priorities.',
                                icon: '⚡'
                            }
                        ].map((feature, i) => (
                            <div key={i} className="p-8 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
                                <div className="text-4xl mb-6">{feature.icon}</div>
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Trust Section */}
            <div className="py-24 border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-8">Trusted by modern teams</p>
                    <div className="flex flex-wrap justify-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        {/* Placeholder for logos */}
                        <div className="text-xl font-bold">Acme Corp</div>
                        <div className="text-xl font-bold">GlobalTech</div>
                        <div className="text-xl font-bold">Nebula</div>
                        <div className="text-xl font-bold">CodeStream</div>
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="py-24">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-blue-600 rounded-3xl p-12 text-center relative overflow-hidden">
                        <div className="relative z-10">
                            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to upgrade your support?</h2>
                            <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
                                Join thousands of teams who rely on Sermuno to deliver world-class customer service.
                            </p>
                            <Link
                                to="/signup"
                                className="inline-block px-8 py-4 rounded-full bg-white text-blue-600 font-bold hover:bg-blue-50 transition-colors"
                            >
                                Get Started for Free
                            </Link>
                        </div>

                        {/* Background pattern */}
                        <div className="absolute top-0 left-0 w-full h-full opacity-10">
                            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                                <defs>
                                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
                                    </pattern>
                                </defs>
                                <rect width="100%" height="100%" fill="url(#grid)" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-50 py-12 border-t border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Sermuno
                        </span>
                    </div>
                    <p className="text-gray-500 text-sm">
                        © {new Date().getFullYear()} Sermuno Inc. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
