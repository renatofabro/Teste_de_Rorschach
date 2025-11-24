import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { testService, profileService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { logout, user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileData, sessionsData] = await Promise.all([
        profileService.getProfile(),
        testService.getTestSessions(),
      ]);
      setProfile(profileData);
      setSessions(sessionsData);
    } catch (err) {
      if (err.response?.status === 404) {
        navigate('/profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const startNewTest = async () => {
    try {
      const session = await testService.startTest();
      navigate(`/test/${session.id}`);
    } catch (err) {
      alert('Erro ao iniciar teste: ' + (err.response?.data?.detail || err.message));
    }
  };

  const viewResult = (sessionId) => {
    navigate(`/result/${sessionId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-calm-600">Carregando...</p>
        </div>
      </div>
    );
  }

  const completedSessions = sessions.filter((s) => s.completed);
  const incompleteSessions = sessions.filter((s) => !s.completed);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary-700">
              Olá, {profile?.name}!
            </h1>
            <p className="text-calm-600 mt-1">
              Bem-vindo ao Teste de Rorschach
            </p>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/profile')}
              className="text-calm-600 hover:text-calm-800 font-medium"
            >
              Editar Perfil
            </button>
            <button
              onClick={logout}
              className="text-calm-600 hover:text-calm-800 font-medium"
            >
              Sair
            </button>
          </div>
        </div>

        {/* Main Action */}
        <div className="card mb-8 bg-gradient-to-br from-primary-500 to-purple-600 text-white animate-fade-in">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h2 className="text-2xl font-bold mb-2">
                Iniciar Novo Teste
              </h2>
              <p className="text-purple-100">
                O teste de Rorschach consiste em 10 pranchas com manchas de tinta.
                Você descreverá o que vê em cada uma delas.
              </p>
              <div className="mt-4 flex items-center gap-2 text-purple-100">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <span>Tempo estimado: 15-20 minutos</span>
              </div>
            </div>
            <button
              onClick={startNewTest}
              className="btn-secondary bg-white hover:bg-purple-50 shrink-0"
            >
              Começar Teste
            </button>
          </div>
        </div>

        {/* Incomplete Sessions */}
        {incompleteSessions.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-calm-800 mb-4">
              Testes em Andamento
            </h3>
            <div className="grid gap-4">
              {incompleteSessions.map((session) => (
                <div key={session.id} className="card-hover bg-yellow-50 border-l-4 border-yellow-500">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-calm-800">
                        Teste iniciado em{' '}
                        {new Date(session.created_at).toLocaleDateString('pt-BR')}
                      </p>
                      <p className="text-sm text-calm-600 mt-1">
                        {session.responses?.length || 0}/10 pranchas respondidas
                      </p>
                    </div>
                    <button
                      onClick={() => navigate(`/test/${session.id}`)}
                      className="btn-primary"
                    >
                      Continuar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completed Sessions */}
        {completedSessions.length > 0 && (
          <div>
            <h3 className="text-xl font-semibold text-calm-800 mb-4">
              Testes Concluídos
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {completedSessions.map((session) => (
                <div key={session.id} className="card-hover">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-green-100 p-3 rounded-full">
                        <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-calm-800">
                          Teste Completo
                        </p>
                        <p className="text-sm text-calm-600">
                          {new Date(session.created_at).toLocaleDateString('pt-BR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => viewResult(session.id)}
                    className="btn-primary w-full"
                  >
                    Ver Resultados
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="card bg-blue-50">
            <h4 className="font-semibold text-blue-900 mb-2">
              Sobre o Teste
            </h4>
            <p className="text-sm text-blue-800">
              O Teste de Rorschach é uma técnica projetiva usada para avaliar
              aspectos da personalidade através da percepção de manchas de tinta.
            </p>
          </div>

          <div className="card bg-purple-50">
            <h4 className="font-semibold text-purple-900 mb-2">
              Como Funciona
            </h4>
            <p className="text-sm text-purple-800">
              Você verá 10 pranchas com manchas simétricas. Descreva o que vê
              em cada uma. Não há respostas certas ou erradas.
            </p>
          </div>

          <div className="card bg-pink-50">
            <h4 className="font-semibold text-pink-900 mb-2">
              Análise por IA
            </h4>
            <p className="text-sm text-pink-800">
              Após completar o teste, nossa IA (modelo Granite) gerará uma
              análise personalizada das suas respostas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
