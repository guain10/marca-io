import React, { useState, useEffect, useCallback } from 'react';
import { Calculator, Clock, Bell, Play, Pause, RotateCcw, Info } from 'lucide-react';
import PanamaFlag from './components/PanamaFlag';
import InfoPanel from './components/InfoPanel';
import './App.css';

const App = () => {
  // Calculator states
  const [activeTab, setActiveTab] = useState('calculator');
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState(null);
  const [operation, setOperation] = useState(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [pressedButton, setPressedButton] = useState(null);
  
  // Time calculator states
  const [startTime, setStartTime] = useState('');
  const [breakDuration, setBreakDuration] = useState('');
  const [endTime, setEndTime] = useState('');
  const [alarmMinutes, setAlarmMinutes] = useState('5');
  const [isAlarmSet, setIsAlarmSet] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [alarmTriggered, setAlarmTriggered] = useState(false);

  // Timer countdown
  useEffect(() => {
    let interval;
    if (isAlarmSet && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setIsAlarmSet(false);
            setAlarmTriggered(true);
            return 0;
          }
          
          if (prev <= parseInt(alarmMinutes) * 60 && !alarmTriggered) {
            setAlarmTriggered(true);
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('¡Marca i\'o - Alarma!', {
                body: `¡Quedan ${Math.ceil(prev / 60)} minutos para regresar al trabajo!`,
                icon: '/favicon.ico',
                tag: 'break-alarm'
              });
            } else {
              alert(`¡Alarma! Quedan ${Math.ceil(prev / 60)} minutos para regresar al trabajo`);
            }
          }
          
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isAlarmSet, timeRemaining, alarmMinutes, alarmTriggered]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Button press handler
  const handleButtonPress = useCallback((buttonId, action) => {
    setPressedButton(buttonId);
    action();
    setTimeout(() => setPressedButton(null), 150);
  }, []);

  // Calculator functions
  const inputNumber = useCallback((num) => {
    if (waitingForNewValue) {
      setDisplay(String(num));
      setWaitingForNewValue(false);
    } else {
      setDisplay(display === '0' ? String(num) : display + num);
    }
  }, [display, waitingForNewValue]);

  const inputOperation = useCallback((nextOperation) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
      setDisplay(`${inputValue} ${nextOperation}`);
    } else if (operation) {
      const currentValue = previousValue || 0;
      const newValue = calculate(currentValue, inputValue, operation);
      setDisplay(`${newValue} ${nextOperation}`);
      setPreviousValue(newValue);
    }

    setWaitingForNewValue(true);
    setOperation(nextOperation);
  }, [display, previousValue, operation]);

  const calculate = (firstValue, secondValue, operation) => {
    switch (operation) {
      case '+': return firstValue + secondValue;
      case '-': return firstValue - secondValue;
      case '×': return firstValue * secondValue;
      case '÷': return secondValue !== 0 ? firstValue / secondValue : 0;
      case '=': return secondValue;
      default: return secondValue;
    }
  };

  const performCalculation = useCallback(() => {
    const inputValue = parseFloat(display);
    if (previousValue !== null && operation) {
      const newValue = calculate(previousValue, inputValue, operation);
      setDisplay(String(newValue));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
    }
  }, [display, previousValue, operation]);

  const clearAll = useCallback(() => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForNewValue(false);
  }, []);

  // Time functions
  const calculateEndTime = useCallback(() => {
    if (!startTime || !breakDuration) return;

    const [hours, minutes] = startTime.split(':').map(Number);
    const breakMin = parseInt(breakDuration);
    
    if (isNaN(hours) || isNaN(minutes) || isNaN(breakMin)) return;
    
    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + breakMin;
    
    const endHours = Math.floor(endMinutes / 60) % 24;
    const endMins = endMinutes % 60;
    
    const formattedEndTime = `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
    setEndTime(formattedEndTime);
    
    const remainingSeconds = breakMin * 60;
    setTimeRemaining(remainingSeconds);
    setAlarmTriggered(false);
  }, [startTime, breakDuration]);

  const startAlarm = useCallback(() => {
    if (timeRemaining > 0) {
      setIsAlarmSet(true);
      setAlarmTriggered(false);
    }
  }, [timeRemaining]);

  const stopAlarm = useCallback(() => {
    setIsAlarmSet(false);
    setAlarmTriggered(false);
  }, []);

  const resetTimer = useCallback(() => {
    setIsAlarmSet(false);
    setTimeRemaining(null);
    setEndTime('');
    setAlarmTriggered(false);
    setStartTime('');
    setBreakDuration('');
  }, []);

  const formatTimeRemaining = useCallback((seconds) => {
    if (!seconds) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getButtonClass = (buttonId, baseClass = '') => {
    const pressedClass = pressedButton === buttonId ? 'scale-95 shadow-lg' : '';
    return `${baseClass} transition-all duration-150 transform ${pressedClass}`;
  };

  // Render principal: centramos todo el contenido con flexbox
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      {/* Contenedor de la app */}
      <div className="max-w-md w-full text-white fade-in-up">
  {/* Header: Título y botón de información */}
      <div className="bg-blue-600 p-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <PanamaFlag size={28} />
          <h1 className="text-2xl font-bold">Marca i'o</h1>
        </div>
        <button
          onClick={() => handleButtonPress('info-btn', () => setShowInfo(!showInfo))}
          className={getButtonClass('info-btn', 'p-2 hover:bg-blue-700 rounded-lg')}
          aria-label="Información de la aplicación"
        >
          <Info size={20} />
        </button>
      </div>

  {/* Panel de información (se muestra/oculta con showInfo) */}
      <InfoPanel show={showInfo} />

  {/* Navegación de pestañas: Calculadora y Tiempo */}
      <div className="flex bg-gray-800 shadow-md">
        <button
          onClick={() => handleButtonPress('calc-tab', () => setActiveTab('calculator'))}
          className={getButtonClass('calc-tab', `flex-1 p-4 flex items-center justify-center gap-2 ${
            activeTab === 'calculator' ? 'bg-blue-600' : 'hover:bg-gray-700'
          }`)}
        >
          <Calculator size={20} />
          Calculadora
        </button>
        <button
          onClick={() => handleButtonPress('time-tab', () => setActiveTab('time'))}
          className={getButtonClass('time-tab', `flex-1 p-4 flex items-center justify-center gap-2 ${
            activeTab === 'time' ? 'bg-blue-600' : 'hover:bg-gray-700'
          }`)}
        >
          <Clock size={20} />
          Tiempo
        </button>
      </div>

  {/* Pestaña Calculadora */}
      {activeTab === 'calculator' && (
        <div className="p-4 fade-in-up">
          {/* Display de la calculadora */}
          <div className="bg-gray-800 p-6 text-right text-2xl font-mono mb-4 rounded-lg min-h-[80px] flex items-center justify-end shadow-inner">
            <div className="break-all">{display}</div>
          </div>

          {/* Botones de la calculadora */}
          <div className="grid grid-cols-4 gap-3">
            {/* Botón de limpiar (Clear) */}
            <button 
              onClick={() => handleButtonPress('clear', clearAll)} 
              className={getButtonClass('clear', 'col-span-2 bg-red-600 hover:bg-red-700 p-4 text-xl font-semibold rounded-lg')}
              style={{ boxShadow: pressedButton === 'clear' ? '0 0 20px rgba(239, 68, 68, 0.5)' : '' }}
            >
              Clear
            </button>

            {/* Botones de operaciones */}
            <button 
              onClick={() => handleButtonPress('divide', () => inputOperation('÷'))} 
              className={getButtonClass('divide', `p-4 text-xl font-semibold rounded-lg ${
                operation === '÷' ? 'bg-orange-500' : 'bg-orange-600 hover:bg-orange-700'
              }`)}
              style={{ boxShadow: pressedButton === 'divide' ? '0 0 20px rgba(249, 115, 22, 0.5)' : '' }}
            >
              ÷
            </button>
            
            <button 
              onClick={() => handleButtonPress('multiply', () => inputOperation('×'))} 
              className={getButtonClass('multiply', `p-4 text-xl font-semibold rounded-lg ${
                operation === '×' ? 'bg-orange-500' : 'bg-orange-600 hover:bg-orange-700'
              }`)}
              style={{ boxShadow: pressedButton === 'multiply' ? '0 0 20px rgba(249, 115, 22, 0.5)' : '' }}
            >
              ×
            </button>

            {/* Números 7-9 */}
            {[7, 8, 9].map(num => (
              <button 
                key={num}
                onClick={() => handleButtonPress(num.toString(), () => inputNumber(num))} 
                className={getButtonClass(num.toString(), 'bg-gray-700 hover:bg-gray-600 p-4 text-xl font-semibold rounded-lg')}
                style={{ boxShadow: pressedButton === num.toString() ? '0 0 20px rgba(156, 163, 175, 0.5)' : '' }}
              >
                {num}
              </button>
            ))}
            
            <button 
              onClick={() => handleButtonPress('subtract', () => inputOperation('-'))} 
              className={getButtonClass('subtract', `p-4 text-xl font-semibold rounded-lg ${
                operation === '-' ? 'bg-orange-500' : 'bg-orange-600 hover:bg-orange-700'
              }`)}
              style={{ boxShadow: pressedButton === 'subtract' ? '0 0 20px rgba(249, 115, 22, 0.5)' : '' }}
            >
              -
            </button>

            {/* Números 4-6 */}
            {[4, 5, 6].map(num => (
              <button 
                key={num}
                onClick={() => handleButtonPress(num.toString(), () => inputNumber(num))} 
                className={getButtonClass(num.toString(), 'bg-gray-700 hover:bg-gray-600 p-4 text-xl font-semibold rounded-lg')}
                style={{ boxShadow: pressedButton === num.toString() ? '0 0 20px rgba(156, 163, 175, 0.5)' : '' }}
              >
                {num}
              </button>
            ))}

            <button 
              onClick={() => handleButtonPress('add', () => inputOperation('+'))} 
              className={getButtonClass('add', `p-4 text-xl font-semibold rounded-lg ${
                operation === '+' ? 'bg-orange-500' : 'bg-orange-600 hover:bg-orange-700'
              }`)}
              style={{ boxShadow: pressedButton === 'add' ? '0 0 20px rgba(249, 115, 22, 0.5)' : '' }}
            >
              +
            </button>

            {/* Números 1-3 */}
            {[1, 2, 3].map(num => (
              <button 
                key={num}
                onClick={() => handleButtonPress(num.toString(), () => inputNumber(num))} 
                className={getButtonClass(num.toString(), 'bg-gray-700 hover:bg-gray-600 p-4 text-xl font-semibold rounded-lg')}
                style={{ boxShadow: pressedButton === num.toString() ? '0 0 20px rgba(156, 163, 175, 0.5)' : '' }}
              >
                {num}
              </button>
            ))}

            {/* Botón igual (=) */}
            <button 
              onClick={() => handleButtonPress('equals', performCalculation)} 
              className={getButtonClass('equals', 'row-span-2 bg-blue-600 hover:bg-blue-700 p-4 text-xl font-semibold rounded-lg')}
              style={{ boxShadow: pressedButton === 'equals' ? '0 0 20px rgba(37, 99, 235, 0.5)' : '' }}
            >
              =
            </button>

            {/* Botón 0 y punto decimal */}
            <button 
              onClick={() => handleButtonPress('0', () => inputNumber(0))} 
              className={getButtonClass('0', 'col-span-2 bg-gray-700 hover:bg-gray-600 p-4 text-xl font-semibold rounded-lg')}
              style={{ boxShadow: pressedButton === '0' ? '0 0 20px rgba(156, 163, 175, 0.5)' : '' }}
            >
              0
            </button>
            <button 
              onClick={() => handleButtonPress('dot', () => inputNumber('.'))} 
              className={getButtonClass('dot', 'bg-gray-700 hover:bg-gray-600 p-4 text-xl font-semibold rounded-lg')}
              style={{ boxShadow: pressedButton === 'dot' ? '0 0 20px rgba(156, 163, 175, 0.5)' : '' }}
            >
              .
            </button>
          </div>
        </div>
      )}

  {/* Pestaña Calculadora de Tiempo */}
      {activeTab === 'time' && (
        <div className="p-4 space-y-6 fade-in-up">
          {/* Formulario para calcular hora de regreso */}
          <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock size={20} />
              Calculadora de Tiempo de Descanso
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Hora de salida:
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full p-3 bg-gray-700 rounded-lg text-white border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Duración del descanso (minutos):
                </label>
                <input
                  type="number"
                  value={breakDuration}
                  onChange={(e) => setBreakDuration(e.target.value)}
                  placeholder="Ej: 45"
                  min="1"
                  max="480"
                  className="w-full p-3 bg-gray-700 rounded-lg text-white border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
              
              <button
                onClick={() => handleButtonPress('calculate-btn', calculateEndTime)}
                disabled={!startTime || !breakDuration}
                className={getButtonClass('calculate-btn', 'w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed p-3 rounded-lg font-semibold')}
                style={{ boxShadow: pressedButton === 'calculate-btn' ? '0 0 20px rgba(37, 99, 235, 0.5)' : '' }}
              >
                Calcular hora de regreso
              </button>
              
              {endTime && (
                <div className="text-center p-4 bg-green-800 rounded-lg animate-pulse">
                  <div className="text-sm text-green-200">Debes regresar a las:</div>
                  <div className="text-3xl font-bold text-green-100 font-mono">{endTime}</div>
                </div>
              )}
            </div>
          </div>

          {/* Configuración de la alarma */}
          {endTime && (
            <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Bell size={20} className={alarmTriggered ? 'text-yellow-400' : ''} />
                Sistema de Alarma
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-300">
                    Avisar con anticipación de:
                  </label>
                  <select
                    value={alarmMinutes}
                    onChange={(e) => setAlarmMinutes(e.target.value)}
                    className="w-full p-3 bg-gray-700 rounded-lg text-white border border-gray-600 focus:border-blue-500 focus:outline-none transition-colors"
                  >
                    <option value="1">1 minuto antes</option>
                    <option value="2">2 minutos antes</option>
                    <option value="5">5 minutos antes</option>
                    <option value="10">10 minutos antes</option>
                  </select>
                </div>
                
                {timeRemaining !== null && (
                  <div className="text-center p-4 bg-blue-800 rounded-lg">
                    <div className="text-sm text-blue-200">Tiempo restante:</div>
                    <div className="text-3xl font-mono font-bold text-blue-100">
                      {formatTimeRemaining(timeRemaining)}
                    </div>
                    {isAlarmSet && (
                      <div className="text-xs text-blue-300 mt-1">⏰ Alarma activa</div>
                    )}
                  </div>
                )}
                
                {/* Botones de control de la alarma */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleButtonPress('start-alarm', startAlarm)}
                    disabled={!timeRemaining || isAlarmSet}
                    className={getButtonClass('start-alarm', 'bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed p-3 rounded-lg font-semibold flex items-center justify-center gap-2')}
                    style={{ boxShadow: pressedButton === 'start-alarm' ? '0 0 20px rgba(34, 197, 94, 0.5)' : '' }}
                  >
                    <Play size={16} />
                    Iniciar
                  </button>
                  
                  <button
                    onClick={() => handleButtonPress('stop-alarm', stopAlarm)}
                    disabled={!isAlarmSet}
                    className={getButtonClass('stop-alarm', 'bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed p-3 rounded-lg font-semibold flex items-center justify-center gap-2')}
                    style={{ boxShadow: pressedButton === 'stop-alarm' ? '0 0 20px rgba(239, 68, 68, 0.5)' : '' }}
                  >
                    <Pause size={16} />
                    Parar
                  </button>
                  
                  <button
                    onClick={() => handleButtonPress('reset-timer', resetTimer)}
                    className={getButtonClass('reset-timer', 'bg-gray-600 hover:bg-gray-700 p-3 rounded-lg font-semibold flex items-center justify-center gap-2')}
                    style={{ boxShadow: pressedButton === 'reset-timer' ? '0 0 20px rgba(107, 114, 128, 0.5)' : '' }}
                  >
                    <RotateCcw size={16} />
                    Reset
                  </button>
                </div>
                
                {/* Alerta visual cuando suena la alarma */}
                {alarmTriggered && (
                  <div className="bg-yellow-600 p-4 rounded-lg text-center pulse-red-animation">
                    <Bell size={32} className="mx-auto mb-2 text-yellow-100" />
                    <div className="font-bold text-yellow-100 text-lg">
                      ¡Es hora de regresar al trabajo!
                    </div>
                    <div className="text-sm text-yellow-200 mt-1">
                      Tu descanso ha terminado
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Ejemplo de uso para el usuario */}
          <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
            <h4 className="font-semibold mb-3 text-blue-400 flex items-center gap-2">
              <span className="text-2xl">💡</span>
              Ejemplo de uso:
            </h4>
            <div className="text-sm text-gray-300 space-y-2">
              <p>
                <strong>Situación:</strong> Sales a descansar a las <span className="text-blue-400">2:33 PM</span> 
                y tu descanso dura <span className="text-green-400">45 minutos</span>
              </p>
              <p>
                <strong>Resultado:</strong> La app calculará que debes regresar a las <span className="text-yellow-400">3:18 PM</span>
              </p>
              <p>
                <strong>Alarma:</strong> Te avisará <span className="text-red-400">5 minutos antes</span> (a las 3:13 PM)
              </p>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default App;