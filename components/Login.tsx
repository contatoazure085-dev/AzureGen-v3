import React, { useState } from 'react';
import { User } from '../types';
import { Mail, User as UserIcon, Lock, ArrowRight, ArrowLeft, Send } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);
  
  // Form States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    
    if (username && password) {
      // Mock auth
      onLogin({
        username,
        name: 'Engenheiro Responsável',
        role: 'Admin'
      });
    } else {
      setError('Preencha todos os campos.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!username || !password || !email) {
      setError('Preencha todos os campos.');
      return;
    }

    if (!email.toLowerCase().endsWith('@gmail.com')) {
      setError('É necessário utilizar um email @gmail.com para cadastro.');
      return;
    }

    // Mock Registration -> Login
    onLogin({
      username,
      name: username,
      role: 'Admin'
    });
  };

  const handleRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email) {
      setError('Por favor, informe o e-mail cadastrado.');
      return;
    }

    // Simulate sending email
    setSuccessMessage(`Um link de recuperação foi enviado para ${email}. Verifique sua caixa de entrada.`);
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setIsRecovering(false);
    resetForm();
  };

  const toggleRecovery = () => {
    setIsRecovering(!isRecovering);
    setIsRegistering(false);
    resetForm();
  };

  const resetForm = () => {
    setError('');
    setSuccessMessage('');
    setUsername('');
    setPassword('');
    setEmail('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#4D5156] to-[#3B82F6] p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-blue-600 blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-gray-600 blur-3xl"></div>
      </div>

      <div className="bg-white/5 backdrop-blur-lg border border-white/10 w-full max-w-md p-8 rounded-2xl shadow-2xl z-10 transition-all duration-300">
        <div className="flex flex-col items-center mb-8">
          {/* NEW AG.O LOGO */}
          <div className="mb-2 flex items-baseline select-none">
            <span className="text-7xl font-black text-white tracking-tighter drop-shadow-lg">AG</span>
            <span className="text-7xl font-black text-[#3B82F6] tracking-tighter drop-shadow-lg">.O</span>
          </div>
          
          <h1 className="text-xl font-medium text-white tracking-widest uppercase opacity-80 text-center">
            AzureGen Obras
          </h1>
          <p className="text-gray-200 mt-2 text-center text-sm">
            {isRecovering 
              ? 'Recuperação de Senha' 
              : isRegistering 
                ? 'Crie sua conta corporativa' 
                : 'Acesse o sistema de gestão'}
          </p>
        </div>

        {isRecovering ? (
          // --- RECOVERY FORM ---
          <form onSubmit={handleRecovery} className="space-y-4 animate-fade-in">
             <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-gray-500" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-300 text-black rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-gray-500"
                placeholder="Digite seu e-mail cadastrado"
              />
            </div>

            {error && <p className="text-red-400 text-sm text-center bg-red-900/20 py-2 rounded">{error}</p>}
            {successMessage && <p className="text-green-400 text-sm text-center bg-green-900/20 py-2 rounded border border-green-900/50">{successMessage}</p>}

            {!successMessage && (
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg transform hover:translate-y-[-2px] transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <span>Enviar Link</span>
                <Send size={18} />
              </button>
            )}

             <button
              type="button"
              onClick={toggleRecovery}
              className="w-full text-gray-300 hover:text-white text-sm py-2 transition-colors flex items-center justify-center space-x-1"
            >
              <ArrowLeft size={14} />
              <span>Voltar para Login</span>
            </button>
          </form>
        ) : isRegistering ? (
          // --- REGISTER FORM ---
          <form onSubmit={handleRegister} className="space-y-4 animate-fade-in">
             <div className="relative">
              <UserIcon className="absolute left-3 top-3.5 text-gray-500" size={18} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white border border-gray-300 text-black rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-gray-500"
                placeholder="Nome de Usuário"
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-gray-500" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-300 text-black rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-gray-500"
                placeholder="seu.email@gmail.com"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-500" size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-gray-300 text-black rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-gray-500"
                placeholder="Defina sua senha"
              />
            </div>

            {error && <p className="text-red-400 text-sm text-center bg-red-900/20 py-2 rounded">{error}</p>}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg transform hover:translate-y-[-2px] transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <span>Criar Conta</span>
              <ArrowRight size={18} />
            </button>

             <button
              type="button"
              onClick={toggleMode}
              className="w-full text-gray-300 hover:text-white text-sm py-2 transition-colors flex items-center justify-center space-x-1"
            >
              <ArrowLeft size={14} />
              <span>Voltar para Login</span>
            </button>
          </form>
        ) : (
          // --- LOGIN FORM ---
          <form onSubmit={handleLogin} className="space-y-5 animate-fade-in">
            <div className="relative">
              <UserIcon className="absolute left-3 top-3.5 text-gray-500" size={18} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white border border-gray-300 text-black rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-gray-500"
                placeholder="Usuário"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-500" size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-gray-300 text-black rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-gray-500"
                placeholder="Senha"
              />
            </div>
            
            <div className="flex justify-end">
                <button 
                    type="button"
                    onClick={toggleRecovery}
                    className="text-xs text-blue-300 hover:text-white transition-colors"
                >
                    Esqueci minha senha
                </button>
            </div>

            {error && <p className="text-red-400 text-sm text-center bg-red-900/20 py-2 rounded">{error}</p>}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow-lg transform hover:translate-y-[-2px] transition-all duration-200"
            >
              Entrar
            </button>

            <div className="pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={toggleMode}
                className="w-full bg-[#4D5156] hover:bg-gray-700 border border-gray-500 text-blue-200 font-semibold py-2 rounded-lg transition-all text-sm"
              >
                Criar Nova Conta
              </button>
            </div>
          </form>
        )}
        
        <div className="mt-8 text-center text-xs text-gray-400">
          &copy; {new Date().getFullYear()} AzureGen Construtora
        </div>
      </div>
    </div>
  );
};

export default Login;