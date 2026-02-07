
import React, { useState, useCallback } from 'react';
import { AppState, RecipeData } from './types';
import { getRecipeRecommendation, generateDishImage, editDishImage } from './services/geminiService';
import Button from './components/Button';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    ingredientsInput: '',
    recipe: null,
    imageUrl: null,
    isLoading: false,
    isEditingImage: false,
    editPrompt: '',
    error: null,
  });

  // 구글 드라이브 배너 이미지 ID
  const fileId = "19ITbZWm_CH-7FUaKbydB9eCEFA442Pbn";
  const bannerUrl = `https://lh3.googleusercontent.com/d/${fileId}`;
  
  // 저장용 구글 드라이브 폴더 링크
  const driveFolderUrl = "https://drive.google.com/drive/folders/1qeF-D4l0c5kYdJdyFR-yuLexa0b3hCeo?usp=sharing";

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, ingredientsInput: e.target.value }));
  };

  const handleEditPromptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, editPrompt: e.target.value }));
  };

  const fetchRecipe = async () => {
    if (!state.ingredientsInput.trim()) return;

    setState(prev => ({ ...prev, isLoading: true, error: null, recipe: null, imageUrl: null }));
    
    try {
      const recipe = await getRecipeRecommendation(state.ingredientsInput);
      setState(prev => ({ ...prev, recipe }));

      const imageUrl = await generateDishImage(recipe.title);
      setState(prev => ({ ...prev, imageUrl, isLoading: false }));
    } catch (err) {
      console.error(err);
      setState(prev => ({ ...prev, isLoading: false, error: '레시피를 가져오거나 이미지를 생성하는 중 오류가 발생했습니다.' }));
    }
  };

  const handleEditImage = async () => {
    if (!state.imageUrl || !state.editPrompt.trim()) return;

    setState(prev => ({ ...prev, isEditingImage: true, error: null }));
    
    try {
      const updatedImageUrl = await editDishImage(state.imageUrl, state.editPrompt);
      setState(prev => ({ ...prev, imageUrl: updatedImageUrl, isEditingImage: false, editPrompt: '' }));
    } catch (err) {
      console.error(err);
      setState(prev => ({ ...prev, isEditingImage: false, error: '이미지 편집 중 오류가 발생했습니다.' }));
    }
  };

  const handleDownloadImage = () => {
    if (!state.imageUrl) return;
    const link = document.createElement('a');
    link.href = state.imageUrl;
    link.download = `${state.recipe?.title || 'ai-recipe'}-dish.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGoToDrive = () => {
    window.open(driveFolderUrl, '_blank');
  };

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      {/* Header Section */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 pt-4 pb-6">
          {/* Hero Banner Image Section */}
          <div className="w-full h-48 md:h-64 mb-6 rounded-3xl overflow-hidden shadow-md relative group bg-orange-500">
            <img 
              src={bannerUrl} 
              alt="AI Chef Banner" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
              onError={(e) => {
                (e.target as HTMLImageElement).className = 'hidden';
                const parent = (e.target as HTMLImageElement).parentElement;
                if (parent) parent.className += " bg-gradient-to-br from-orange-400 to-rose-500";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-6 md:p-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white shadow-xl ring-2 ring-white/30 transition-transform group-hover:rotate-6">
                  <i className="fa-solid fa-utensils text-2xl"></i>
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white drop-shadow-lg">AI 레시피 쉐프</h1>
                  <p className="text-white/90 text-sm md:text-base font-medium opacity-90">세상에 단 하나뿐인 나만의 요리법</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-orange-400"></i>
              <input 
                type="text"
                placeholder="냉장고에 있는 재료를 알려주세요 (예: 고구마, 양파, 닭가슴살)"
                className="w-full pl-12 pr-4 py-4 bg-slate-100 border-2 border-transparent focus:border-orange-500/30 focus:bg-white rounded-2xl focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-slate-700 placeholder:text-slate-400 font-medium"
                value={state.ingredientsInput}
                onChange={handleInputChange}
                onKeyDown={(e) => e.key === 'Enter' && fetchRecipe()}
              />
            </div>
            <Button 
              onClick={fetchRecipe} 
              isLoading={state.isLoading}
              className="md:w-48 w-full shadow-orange-500/20 py-4"
            >
              레시피 만들기
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-8">
        {state.error && (
          <div className="bg-red-50 text-red-600 p-5 rounded-2xl flex items-center gap-4 border border-red-100 animate-in fade-in slide-in-from-top-4">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <div>
              <p className="font-bold">앗! 문제가 발생했어요</p>
              <p className="text-sm opacity-80">{state.error}</p>
            </div>
          </div>
        )}

        {state.isLoading && !state.recipe && (
          <div className="space-y-6 bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm animate-pulse">
            <div className="h-10 bg-slate-100 rounded-xl w-1/2 mb-6"></div>
            <div className="space-y-3">
              <div className="h-4 bg-slate-50 rounded-lg w-full"></div>
              <div className="h-4 bg-slate-50 rounded-lg w-5/6"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
              <div className="aspect-square bg-slate-100 rounded-[2rem]"></div>
              <div className="space-y-6 pt-4">
                <div className="h-4 bg-slate-100 rounded-lg w-full"></div>
                <div className="h-4 bg-slate-100 rounded-lg w-full"></div>
                <div className="h-4 bg-slate-100 rounded-lg w-full"></div>
              </div>
            </div>
          </div>
        )}

        {state.recipe && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out">
            {/* Left: Recipe Details */}
            <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-4xl font-black text-slate-800 leading-tight">{state.recipe.title}</h2>
              </div>
              <div className="bg-orange-50 text-orange-600 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-orange-100 inline-block mb-6">
                Chef's Signature
              </div>
              <p className="text-slate-500 mb-10 leading-relaxed italic text-lg border-l-4 border-orange-200 pl-6">
                "{state.recipe.description}"
              </p>
              
              <div className="mb-12">
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-orange-500 mb-6 flex items-center gap-3">
                  <span className="w-8 h-px bg-orange-200"></span>
                  필요 재료
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {state.recipe.ingredients.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 text-slate-700 bg-slate-50/80 border border-slate-100 px-5 py-3 rounded-2xl text-sm font-semibold transition-colors hover:bg-white hover:shadow-sm">
                      <i className="fa-solid fa-circle-check text-orange-400"></i>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-orange-500 mb-8 flex items-center gap-3">
                  <span className="w-8 h-px bg-orange-200"></span>
                  조리 과정
                </h3>
                <ol className="space-y-10">
                  {state.recipe.steps.map((step, i) => (
                    <li key={i} className="flex gap-6 group">
                      <div className="flex-shrink-0 relative">
                        <div className="w-12 h-12 rounded-[1.25rem] bg-slate-900 text-white flex items-center justify-center font-black text-lg z-10 relative group-hover:bg-orange-500 group-hover:scale-110 transition-all duration-300 shadow-lg">
                          {i + 1}
                        </div>
                        {i < state.recipe.steps.length - 1 && (
                          <div className="absolute top-12 left-1/2 -translate-x-1/2 w-0.5 h-16 bg-gradient-to-b from-slate-200 to-transparent"></div>
                        )}
                      </div>
                      <p className="text-slate-700 leading-relaxed pt-3 font-semibold text-base">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Right: Image & Tools */}
            <section className="space-y-6 sticky top-40">
              <div className="relative group overflow-hidden rounded-[3rem] bg-slate-100 aspect-square shadow-2xl ring-1 ring-black/5">
                {state.imageUrl ? (
                  <img 
                    src={state.imageUrl} 
                    alt={state.recipe.title} 
                    className={`w-full h-full object-cover transition-all duration-1000 group-hover:scale-105 ${state.isEditingImage ? 'opacity-40 blur-md scale-95' : 'opacity-100'}`}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 space-y-6 p-12 text-center bg-gradient-to-br from-slate-50 to-slate-100">
                    <div className="relative">
                      <div className="absolute -inset-4 bg-orange-400/20 rounded-full blur-2xl animate-pulse"></div>
                      <i className="fa-solid fa-utensils text-7xl text-orange-200 relative z-10"></i>
                    </div>
                    <p className="text-lg font-black text-slate-700 tracking-tight relative z-10">AI 요리 촬영 중...</p>
                  </div>
                )}
                
                {state.isEditingImage && (
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="bg-white/95 backdrop-blur-xl px-8 py-5 rounded-3xl flex flex-col items-center gap-3 shadow-2xl border border-white">
                      <i className="fa-solid fa-wand-sparkles text-3xl text-orange-500 animate-spin"></i>
                      <span className="text-lg font-black text-slate-800 tracking-tight">수정 중...</span>
                    </div>
                  </div>
                )}
              </div>

              {state.imageUrl && (
                <div className="space-y-4">
                  {/* Action Buttons: Save & Drive */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="accent" 
                      onClick={handleDownloadImage}
                      className="!py-4 rounded-2xl shadow-emerald-500/20"
                    >
                      <i className="fa-solid fa-download"></i>
                      이미지 다운로드
                    </Button>
                    <Button 
                      variant="secondary" 
                      onClick={handleGoToDrive}
                      className="!py-4 rounded-2xl shadow-slate-500/10"
                    >
                      <i className="fa-brands fa-google-drive"></i>
                      드라이브 업로드
                    </Button>
                  </div>

                  {/* Edit Tool Box */}
                  <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 space-y-6 relative overflow-hidden group">
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 text-slate-800 font-black text-xl mb-4">
                        <i className="fa-solid fa-magic-wand-sparkles text-orange-500"></i>
                        <h4>AI 이미지 편집</h4>
                      </div>
                      <div className="flex flex-col gap-3">
                        <input 
                          type="text" 
                          placeholder="예: 치즈를 더 듬뿍 얹어줘"
                          className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/30 outline-none transition-all text-sm font-bold text-slate-700"
                          value={state.editPrompt}
                          onChange={handleEditPromptChange}
                          onKeyDown={(e) => e.key === 'Enter' && handleEditImage()}
                        />
                        <Button 
                          onClick={handleEditImage} 
                          isLoading={state.isEditingImage}
                          className="w-full !py-4 shadow-orange-500/20"
                        >
                          스타일 변경 적용
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Empty State */}
        {!state.recipe && !state.isLoading && (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-10 animate-in fade-in zoom-in-95 duration-700">
            <div className="relative">
              <div className="w-48 h-48 bg-white rounded-[3rem] shadow-2xl flex items-center justify-center text-orange-100 border border-slate-50 overflow-hidden group">
                <i className="fa-solid fa-kitchen-set text-8xl transition-transform group-hover:scale-110 duration-500"></i>
              </div>
              <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-orange-500 rounded-[1.5rem] shadow-2xl flex items-center justify-center ring-8 ring-slate-50 animate-bounce">
                <i className="fa-solid fa-wand-magic-sparkles text-white text-2xl"></i>
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">오늘의 요리는 무엇인가요?</h3>
              <p className="text-slate-500 max-w-sm mx-auto font-bold text-lg">재료를 입력하고 AI가 만드는 이미지를 확인해보세요.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {['삼겹살, 김치, 두부', '새우, 마늘, 파스타', '참치캔, 양파, 마요네즈'].map(tag => (
                <button 
                  key={tag}
                  onClick={() => setState(prev => ({ ...prev, ingredientsInput: tag }))}
                  className="px-6 py-3 bg-white rounded-2xl text-sm font-black text-slate-600 border border-slate-100 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50/30 transition-all shadow-md active:scale-95"
                >
                  <span className="text-orange-400 mr-1">#</span>{tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 mt-24 pb-12 text-center border-t border-slate-100 pt-12">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-slate-300 font-black tracking-widest text-xs uppercase">
            <i className="fa-solid fa-gemini"></i>
            <span>Powered by Gemini 2.5 Flash</span>
          </div>
          <p className="text-slate-400 text-[10px] font-bold">© 2024 AI Recipe Chef. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
