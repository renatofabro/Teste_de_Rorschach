import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { testService } from '../services/api';

const Result = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadResult();
  }, [sessionId]);

  const loadResult = async () => {
    try {
      const data = await testService.getTestResult(sessionId);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao carregar resultados');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-calm-600">Carregando resultados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md text-center">
          <div className="bg-red-100 p-4 rounded-full w-16 h-16 mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-calm-800 mb-2">Erro</h2>
          <p className="text-calm-600 mb-6">{error}</p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="bg-green-100 p-4 rounded-full w-20 h-20 mx-auto mb-4">
            <svg className="w-12 h-12 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-primary-700 mb-2">
            Teste Concluído!
          </h1>
          <p className="text-calm-600">
            Aqui está sua análise personalizada gerada por IA
          </p>
          <p className="text-sm text-calm-500 mt-2">
            Concluído em {new Date(result.created_at).toLocaleDateString('pt-BR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        {/* Analysis Section */}
        <div className="space-y-6">
          <div className="card animate-fade-in">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-primary-100 p-2 rounded-lg">
                <svg className="w-6 h-6 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-calm-800">
                  Análise Geral
                </h2>
                <p className="text-calm-600 text-sm mt-1">
                  Interpretação das suas respostas
                </p>
              </div>
            </div>
            <div className="prose max-w-none">
              <p className="text-calm-700 whitespace-pre-wrap leading-relaxed">
                {result.analysis}
              </p>
            </div>
          </div>

          {/* Insights Section */}
          <div className="card animate-fade-in bg-gradient-to-br from-purple-50 to-pink-50 border-l-4 border-purple-500">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-purple-100 p-2 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-purple-900">
                  Principais Insights
                </h2>
                <p className="text-purple-700 text-sm mt-1">
                  Aspectos relevantes identificados
                </p>
              </div>
            </div>
            <div className="prose max-w-none">
              <p className="text-purple-800 whitespace-pre-wrap leading-relaxed">
                {result.insights}
              </p>
            </div>
          </div>

          {/* Recommendations Section */}
          <div className="card animate-fade-in bg-gradient-to-br from-blue-50 to-cyan-50 border-l-4 border-blue-500">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-blue-100 p-2 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-blue-900">
                  Recomendações
                </h2>
                <p className="text-blue-700 text-sm mt-1">
                  Sugestões para seu desenvolvimento
                </p>
              </div>
            </div>
            <div className="prose max-w-none">
              <p className="text-blue-800 whitespace-pre-wrap leading-relaxed">
                {result.recommendations}
              </p>
            </div>
          </div>

          {/* Important Note */}
          <div className="card bg-yellow-50 border-l-4 border-yellow-500">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-yellow-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="font-semibold text-yellow-900 mb-2">
                  Aviso Importante
                </h3>
                <p className="text-sm text-yellow-800">
                  Esta análise foi gerada por inteligência artificial para fins educacionais
                  e de autoconhecimento. Ela <strong>NÃO substitui</strong> uma avaliação
                  psicológica profissional. Se você está buscando apoio psicológico,
                  consulte um profissional qualificado.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 justify-center pt-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Voltar ao Dashboard
            </button>
            <button
              onClick={() => window.print()}
              className="btn-primary"
            >
              Imprimir Resultados
            </button>
          </div>
        </div>

        {/* Print Styles */}
        <style>{`
          @media print {
            .btn-primary, .btn-secondary {
              display: none;
            }
          }
        `}</style>
      </div>
    </div>
  );
};

export default Result;
