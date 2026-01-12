
import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-gray-800 text-white py-8 mt-auto">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <h3 className="text-xl font-bold mb-4">Platform de Streaming</h3>
                        <p className="text-gray-400">
                            Votre plateforme de streaming préférée. Regardez vos vidéos favorites en haute qualité.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Liens Rapides</h3>
                        <ul className="space-y-2">
                            <li><a href="/" className="text-gray-400 hover:text-white transition-colors">Accueil</a></li>
                            <li><a href="/dashboard" className="text-gray-400 hover:text-white transition-colors">Tableau de bord</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Contact</h3>
                        <p className="text-gray-400">admin@gmail.com</p>
                        <p className="text-gray-400">+212 609303421</p>
                    </div>
                </div>
                <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
                    <p>&copy; {new Date().getFullYear()} Platform de Streaming. Tous droits réservés.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
