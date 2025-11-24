import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { profileService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const Profile = () => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    education_level: '',
    occupation: '',
    previous_therapy: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasProfile, setHasProfile] = useState(false);

  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    checkExistingProfile();
  }, []);

  const checkExistingProfile = async () => {
    try {
      const profile = await profileService.getProfile();
      if (profile) {
        setFormData(profile);
        setHasProfile(true);
      }
    } catch (err) {
      // Profile doesn't exist yet
      console.log('No existing profile');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await profileService.createProfile({
        ...formData,
        age: parseInt(formData.age),
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao salvar perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary-700">
              {hasProfile ? 'Meu Perfil' : 'Complete seu Perfil'}
            </h1>
            <p className="text-calm-600 mt-2">
              Essas informações nos ajudam a personalizar sua experiência
            </p>
          </div>
          <button
            onClick={logout}
            className="text-calm-600 hover:text-calm-800 font-medium"
          >
            Sair
          </button>
        </div>

        <div className="card animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-calm-700 mb-2">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="João Silva"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-calm-700 mb-2">
                  Idade *
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="25"
                  min="18"
                  max="120"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-calm-700 mb-2">
                  Gênero *
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="masculino">Masculino</option>
                  <option value="feminino">Feminino</option>
                  <option value="nao-binario">Não-binário</option>
                  <option value="prefiro-nao-dizer">Prefiro não dizer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-calm-700 mb-2">
                  Nível Educacional *
                </label>
                <select
                  name="education_level"
                  value={formData.education_level}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Selecione...</option>
                  <option value="fundamental">Ensino Fundamental</option>
                  <option value="medio">Ensino Médio</option>
                  <option value="superior-incompleto">Superior Incompleto</option>
                  <option value="superior-completo">Superior Completo</option>
                  <option value="pos-graduacao">Pós-graduação</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-calm-700 mb-2">
                  Ocupação
                </label>
                <input
                  type="text"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Desenvolvedor, Professor, etc."
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="previous_therapy"
                    checked={formData.previous_therapy}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium text-calm-700">
                    Já fiz terapia ou acompanhamento psicológico anteriormente
                  </span>
                </label>
              </div>
            </div>

            <div className="pt-6 border-t border-calm-200">
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Salvando...' : hasProfile ? 'Atualizar e Continuar' : 'Salvar e Continuar'}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-6 card bg-primary-50 border-l-4 border-primary-500">
          <h3 className="font-semibold text-primary-900 mb-2">
            Privacidade e Segurança
          </h3>
          <p className="text-sm text-primary-800">
            Suas informações são confidenciais e usadas apenas para personalizar
            o teste. Nenhum dado será compartilhado com terceiros.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
