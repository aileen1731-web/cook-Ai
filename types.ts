
export interface RecipeData {
  title: string;
  description: string;
  ingredients: string[];
  steps: string[];
}

export interface AppState {
  ingredientsInput: string;
  recipe: RecipeData | null;
  imageUrl: string | null;
  isLoading: boolean;
  isEditingImage: boolean;
  editPrompt: string;
  error: string | null;
}
