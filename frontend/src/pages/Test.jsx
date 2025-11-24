import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { testService } from '../services/api';

const INKBLOT_PLACEHOLDERS = [
  // Placeholders representando as 10 pranchas de Rorschach
  // Em produção, você usaria imagens reais das pranchas
  { id: 1, color: '#000000', name: 'Prancha I', desc: 'Mancha preta simétrica' },
  { id: 2, color: '#8B0000', name: 'Prancha II', desc: 'Mancha preta e vermelha' },
  { id: 3, color: '#DC143C', name: 'Prancha III', desc: 'Figuras humanoides' },
  { id: 4, color: '#1a1a1a', name: 'Prancha IV', desc: 'Figura imponente' },
  { id: 5, color: '#000000', name: 'Prancha V', desc: 'Borboleta ou morcego' },
  { id: 6, color: '#2d2d2d', name: 'Prancha VI', desc: 'Mancha alongada' },
  { id: 7, color: '#4a4a4a', name: 'Prancha VII', desc: 'Figuras femininas' },
  { id: 8, color: '#FF69B4', name: 'Prancha VIII', desc: 'Primeira colorida' },
  { id: 9, color: '#FFA500', name: 'Prancha IX', desc: 'Cores variadas' },
  { id: 10, color: '#87CEEB', name: 'Prancha X', desc: 'Multicolorida' },
];

const Test = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [currentCard, setCurrentCard] = useState(0);
  const [response, setResponse] = useState('');
  const [startTime, setStartTime] = useState(Date.now());
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    setStartTime(Date.now());
    // Limpa a resposta quando muda de carta
    setResponse('');
  }, [currentCard]);

  const handleSubmitResponse = async () => {
    if (!response.trim()) {
      alert('Por favor, descreva o que você vê na imagem.');
      return;
    }

    setLoading(true);
    const responseTime = Math.floor((Date.now() - startTime) / 1000);

    try {
      await testService.submitResponse(sessionId, {
        card_number: currentCard + 1,
        response_text: response,
        response_time: responseTime,
      });

      const newResponses = [...responses, currentCard];
      setResponses(newResponses);

      if (currentCard < 9) {
        setCurrentCard(currentCard + 1);
      } else {
        // Completar teste
        await completeTest();
      }
    } catch (err) {
      alert('Erro ao enviar resposta: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const completeTest = async () => {
    setCompleting(true);
    try {
      await testService.completeTest(sessionId);
      navigate(`/result/${sessionId}`);
    } catch (err) {
      alert('Erro ao finalizar teste: ' + (err.response?.data?.detail || err.message));
      setCompleting(false);
    }
  };

  const goToCard = (index) => {
    if (responses.includes(index) || index === responses.length) {
      setCurrentCard(index);
    }
  };

  const currentInkblot = INKBLOT_PLACEHOLDERS[currentCard];
  const progress = ((responses.length) / 10) * 100;

  if (completing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="card text-center max-w-md">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-primary-700 mb-2">
            Analisando suas respostas...
          </h2>
          <p className="text-calm-600">
            A IA está gerando sua análise personalizada. Isso pode levar alguns momentos.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-2xl font-bold text-primary-700">
              Teste de Rorschach
            </h1>
            <span className="text-calm-600 font-medium">
              {responses.length}/10 completas
            </span>
          </div>
          <div className="w-full bg-calm-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-primary-500 to-purple-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Card Navigation */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {INKBLOT_PLACEHOLDERS.map((card, index) => (
            <button
              key={card.id}
              onClick={() => goToCard(index)}
              disabled={!responses.includes(index) && index !== responses.length}
              className={`
                flex-shrink-0 w-12 h-12 rounded-lg font-semibold transition-all
                ${
                  currentCard === index
                    ? 'bg-primary-600 text-white ring-4 ring-primary-200'
                    : responses.includes(index)
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : index === responses.length
                    ? 'bg-calm-200 text-calm-700 hover:bg-calm-300'
                    : 'bg-calm-100 text-calm-400 cursor-not-allowed'
                }
              `}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {/* Main Card */}
        <div className="card animate-fade-in">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-calm-800 mb-2">
              {currentInkblot.name}
            </h2>
            <p className="text-calm-600">{currentInkblot.desc}</p>
          </div>

          {/* Inkblot Display */}
          <div className="bg-calm-100 rounded-xl p-8 mb-6 flex items-center justify-center min-h-[300px]">
            <div className="relative">
              {/* Placeholder simétrico representando uma mancha de tinta */}
              <svg width="300" height="300" viewBox="0 0 300 300">
                {/* Espelho da mancha */}
                <defs>
                  <filter id="blur">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2" />
                  </filter>
                </defs>

                {/* Forma abstrata simétrica */}
                <g filter="url(#blur)">
                  {/* Lado esquerdo */}
                  <ellipse cx="100" cy="150" rx="60" ry="100" fill={currentInkblot.color} opacity="0.9" />
                  <circle cx="80" cy="100" r="40" fill={currentInkblot.color} opacity="0.8" />
                  <circle cx="90" cy="200" r="35" fill={currentInkblot.color} opacity="0.85" />

                  {/* Lado direito (espelhado) */}
                  <ellipse cx="200" cy="150" rx="60" ry="100" fill={currentInkblot.color} opacity="0.9" />
                  <circle cx="220" cy="100" r="40" fill={currentInkblot.color} opacity="0.8" />
                  <circle cx="210" cy="200" r="35" fill={currentInkblot.color} opacity="0.85" />

                  {/* Centro */}
                  <ellipse cx="150" cy="150" rx="30" ry="120" fill={currentInkblot.color} opacity="0.95" />
                </g>
              </svg>

              <p className="text-center text-sm text-calm-500 mt-4">
                Representação ilustrativa - Use sua imaginação
              </p>
            </div>
          </div>

          {/* Response Input */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-calm-700 mb-2">
                O que você vê nesta imagem?
              </label>
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                className="input-field min-h-[120px] resize-none"
                placeholder="Descreva com detalhes o que você visualiza nesta mancha. Não há respostas certas ou erradas. Seja espontâneo e honesto."
                disabled={loading}
              />
              <p className="text-sm text-calm-500 mt-2">
                Dica: Descreva formas, objetos, pessoas, animais ou qualquer coisa que a mancha lembre você.
              </p>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-calm-200">
              <button
                onClick={() => currentCard > 0 && setCurrentCard(currentCard - 1)}
                disabled={currentCard === 0 || loading}
                className="btn-secondary disabled:opacity-50"
              >
                ← Anterior
              </button>

              <button
                onClick={handleSubmitResponse}
                disabled={loading}
                className="btn-primary"
              >
                {loading
                  ? 'Enviando...'
                  : currentCard === 9
                  ? 'Finalizar Teste'
                  : 'Próxima →'}
              </button>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 card bg-blue-50 border-l-4 border-blue-500">
          <h3 className="font-semibold text-blue-900 mb-2">
            Instruções
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Observe cuidadosamente a mancha de tinta</li>
            <li>• Descreva tudo o que você consegue visualizar</li>
            <li>• Não há respostas certas ou erradas</li>
            <li>• Seja espontâneo e honesto em suas descrições</li>
            <li>• Tome o tempo que precisar em cada prancha</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Test;
