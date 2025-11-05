import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const GEMINI_API_KEY = 'AIzaSyDnFmWK__Nh2xiVMv3i4yYR0hMys7Z6Rp4';

interface Ingredient {
  name: string;
  quantity: string;
  unit: string;
  category: string;
}

interface RecipeSuggestion {
  id: string;
  name: string;
  description: string;
  cookingTime: string;
  difficulty: string;
  cuisine: string;
  servings: number;
  ingredients: string[];
  instructions: string[];
  imageUrl?: string;
}

const categories = ['Vegetables', 'Fruits', 'Grains', 'Dairy', 'Meat', 'Seafood'];
const units = ['piece', 'kg', 'g', 'l', 'ml'];

export default function RecipesScreen() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [recipes, setRecipes] = useState<RecipeSuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [selectedUnit, setSelectedUnit] = useState('piece');
  const [selectedCategory, setSelectedCategory] = useState('Vegetables');

  const openAddModal = () => {
    setItemName('');
    setQuantity('1');
    setSelectedUnit('piece');
    setSelectedCategory('Vegetables');
    setModalVisible(true);
  };

  const addIngredient = () => {
    if (!itemName.trim()) {
      Alert.alert('Error', 'Please enter ingredient name');
      return;
    }

    const newIngredient: Ingredient = {
      name: itemName.trim(),
      quantity: quantity || '1',
      unit: selectedUnit,
      category: selectedCategory,
    };

    setIngredients([...ingredients, newIngredient]);
    setModalVisible(false);
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const searchRecipes = async () => {
    if (ingredients.length === 0) {
      Alert.alert('Error', 'Please add at least one ingredient');
      return;
    }

    setLoading(true);
    setRecipes([]); // Clear existing recipes
    
    try {
      const ingredientList = ingredients.map(ing => `${ing.quantity} ${ing.unit} ${ing.name}`).join(', ');

      // Detailed but friendly prompt for comprehensive recipes matching home page quality
      const prompt = `You are a professional chef creating detailed recipes. Using these ingredients: ${ingredientList}

Create 10 delicious and diverse recipes. Return ONLY a JSON array (no markdown, no extra text):

EXAMPLE FORMAT TO FOLLOW:
[
  {
    "name": "Honey Garlic Chicken",
    "description": "Tender chicken in a sweet and savory Asian glaze",
    "cookingTime": "25 minutes",
    "difficulty": "Easy",
    "cuisine": "Asian",
    "servings": 4,
    "ingredients": [
      "800g boneless chicken thighs, cut into bite-sized pieces",
      "1/3 cup (80ml) honey",
      "1/4 cup (60ml) low-sodium soy sauce",
      "6 cloves garlic, minced",
      "2 tablespoons fresh ginger, grated",
      "2 tablespoons rice vinegar",
      "1 tablespoon sesame oil",
      "2 tablespoons vegetable oil for cooking",
      "2 tablespoons cornstarch",
      "1/4 cup water",
      "2 tablespoons sesame seeds for garnish",
      "3 green onions, sliced",
      "Salt and black pepper to taste"
    ],
    "instructions": [
      "Pat the chicken pieces dry with paper towels and season lightly with salt and pepper. This helps achieve a better sear.",
      "In a small bowl, whisk together honey, soy sauce, minced garlic, grated ginger, rice vinegar, and sesame oil. Set this sauce aside.",
      "Heat vegetable oil in a large skillet or wok over medium-high heat until it shimmers.",
      "Add the chicken pieces in a single layer (work in batches if needed). Cook for 4-5 minutes on each side until golden brown and cooked through.",
      "While chicken is cooking, mix cornstarch with water in a small bowl to create a slurry. This will thicken the sauce.",
      "Once chicken is cooked, reduce heat to medium and pour the honey garlic sauce over the chicken.",
      "Bring the sauce to a gentle simmer and cook for 2-3 minutes, stirring frequently to coat the chicken.",
      "Add the cornstarch slurry to the pan, stirring constantly. The sauce will thicken within 1-2 minutes into a glossy glaze.",
      "Remove from heat once the sauce coats the chicken beautifully and has a syrupy consistency.",
      "Transfer to a serving plate and garnish generously with sesame seeds and sliced green onions.",
      "Serve immediately over steamed jasmine rice or with stir-fried vegetables. Enjoy!"
    ]
  }
]

REQUIREMENTS:
- Include 10-13 ingredients with EXACT measurements (e.g., "500g boneless chicken breast, diced", "2 tablespoons olive oil", "1 teaspoon salt")
- Include 10-12 detailed instructions
- Each instruction should:
  * Explain the technique (e.g., "Pat dry with paper towels", "Heat until it shimmers")
  * Include timing when relevant (e.g., "Cook for 4-5 minutes", "Simmer for 20 minutes")
  * Include temperatures when relevant (e.g., "Preheat oven to 450°F", "over medium-high heat")
  * Explain WHY (e.g., "This helps achieve a better sear", "This ensures even cooking")
  * Be conversational and helpful

Return ONLY the JSON array, no other text.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8000,
          }
        }),
      });

      const data = await response.json();

      if (data.error) {
        console.error('🚨 Gemini API Error:', JSON.stringify(data.error, null, 2));
        throw new Error(data.error.message || JSON.stringify(data.error));
      }

      if (!response.ok) {
        console.error('🚨 HTTP Error:', response.status, response.statusText);
        console.error('🚨 Response:', JSON.stringify(data, null, 2));
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) {
        throw new Error('No response from API');
      }

      console.log('📝 AI Recipe Response (first 100 chars):', content.substring(0, 100));

      // Check if AI refused to help (common refusal patterns)
      const refusalPatterns = [
        "I can't provide",
        "I cannot provide",
        "I'm unable to",
        "I can't help with",
        "I apologize",
        "I'm sorry"
      ];

      const isRefusal = refusalPatterns.some(pattern =>
        content.toLowerCase().includes(pattern.toLowerCase())
      );

      if (isRefusal) {
        console.log('⚠️ AI refused to generate recipes, using fallbacks');
        throw new Error('AI_REFUSED');
      }

      // Extract JSON from response - robust parsing
      let parsedRecipes = null;

      // Try to extract JSON array
      const jsonMatch = content.match(/\[\s*\{[\s\S]*\}\s*\]/);

      if (jsonMatch) {
        try {
          let jsonString = jsonMatch[0];

          // Advanced JSON cleaning
          jsonString = jsonString
            .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
            .replace(/\n/g, ' ') // Remove newlines
            .replace(/\r/g, '') // Remove carriage returns
            .replace(/\t/g, ' ') // Remove tabs
            .replace(/\s+/g, ' ') // Normalize whitespace
            .trim();

          parsedRecipes = JSON.parse(jsonString);
          console.log('✅ Successfully parsed', parsedRecipes.length, 'recipes');
        } catch (parseError: any) {
          console.error('❌ JSON Parse Error:', parseError.message);
          console.log('Failed JSON (first 300 chars):', jsonMatch[0].substring(0, 300));
        }
      }

      // If parsing failed, use fallback recipes based on ingredients
      if (!parsedRecipes || !Array.isArray(parsedRecipes) || parsedRecipes.length === 0) {
        console.log('⚠️ Using fallback recipes');
        // Removed alert - fallbacks work great, no need to alarm the user!

        // Generate smart fallback with DETAILED ingredients and instructions
        const userIngredients = ingredients.map(ing => `${ing.quantity} ${ing.unit} ${ing.name}`);

        parsedRecipes = [
          {
            name: `${ingredients[0]?.name || 'Mixed'} Stir Fry`,
            description: `Quick and easy Asian-style stir fry featuring ${ingredients.slice(0, 3).map(i => i.name).join(', ')} with aromatic garlic and ginger`,
            cookingTime: "25 minutes",
            difficulty: "Easy",
            cuisine: "Asian",
            servings: 4,
            ingredients: userIngredients.concat([
              '3 tablespoons vegetable oil or peanut oil',
              '4 cloves garlic, minced',
              '2 tablespoons fresh ginger, grated',
              '3 tablespoons low-sodium soy sauce',
              '2 tablespoons oyster sauce',
              '1 tablespoon sesame oil',
              '1 teaspoon cornstarch mixed with 2 tablespoons water',
              '2 green onions, sliced',
              '1 tablespoon sesame seeds',
              'Salt and white pepper to taste'
            ]),
            instructions: [
              'Prepare all ingredients by washing and cutting them into uniform bite-sized pieces. This ensures even cooking.',
              'In a small bowl, mix cornstarch with water to create a slurry. Set aside.',
              'Heat a large wok or skillet over high heat until it begins to smoke slightly. This is the key to good stir fry.',
              'Add vegetable oil and swirl to coat the wok. Wait until the oil shimmers.',
              'Add minced garlic and grated ginger, stir frying for 30 seconds until fragrant. Be careful not to burn.',
              'Add your ingredients starting with the hardest/densest items first. Stir fry for 3-4 minutes, tossing constantly.',
              'Add soy sauce and oyster sauce, tossing to coat everything evenly. Cook for another 2-3 minutes.',
              'Pour in the cornstarch slurry while stirring. The sauce will thicken and become glossy within 1 minute.',
              'Drizzle sesame oil over the stir fry and toss once more. Remove from heat.',
              'Transfer to a serving plate, garnish with green onions and sesame seeds. Serve immediately over steamed rice!'
            ]
          },
          {
            name: `Hearty ${ingredients[0]?.name || 'Vegetable'} Soup`,
            description: `Warming and nutritious soup featuring ${ingredients.slice(0, 2).map(i => i.name).join(' and ')} in a flavorful homemade broth`,
            cookingTime: "35 minutes",
            difficulty: "Easy",
            cuisine: "Comfort Food",
            servings: 6,
            ingredients: userIngredients.concat([
              '6 cups (1.5L) vegetable or chicken broth',
              '1 large onion, diced',
              '3 cloves garlic, minced',
              '2 bay leaves',
              '2 tablespoons olive oil',
              '1 teaspoon dried thyme',
              '1 teaspoon dried oregano',
              '1/2 teaspoon black pepper',
              'Salt to taste',
              'Fresh parsley for garnish',
              '1 tablespoon lemon juice (optional)'
            ]),
            instructions: [
              'Wash and chop all vegetables into even-sized pieces, about 1-inch cubes. This ensures they cook at the same rate.',
              'Heat olive oil in a large pot over medium heat. Once hot, add diced onions and sauté for 5 minutes until translucent and soft.',
              'Add minced garlic and cook for another minute, stirring constantly to prevent burning.',
              'Pour in the broth and add bay leaves. Bring to a boil over high heat.',
              'Once boiling, reduce heat to medium-low and add all your prepared vegetables.',
              'Add dried thyme, oregano, black pepper, and salt. Stir well to combine.',
              'Cover the pot partially and let simmer for 20-25 minutes, or until all vegetables are tender when pierced with a fork.',
              'Taste the soup and adjust seasoning as needed. Add more salt, pepper, or herbs to your preference.',
              'Remove bay leaves before serving. Add a splash of lemon juice for brightness if desired.',
              'Ladle into bowls, garnish with fresh parsley, and serve hot with crusty bread!'
            ]
          },
          {
            name: `Baked ${ingredients[0]?.name || 'Veggie'} Casserole`,
            description: `Comforting baked casserole with ${ingredients[0]?.name || 'vegetables'}, cheese, and a golden breadcrumb topping`,
            cookingTime: "50 minutes",
            difficulty: "Medium",
            cuisine: "American",
            servings: 6,
            ingredients: userIngredients.concat([
              '2 cups (200g) shredded cheddar cheese',
              '1/2 cup (50g) grated Parmesan cheese',
              '3 large eggs, beaten',
              '1 cup (240ml) heavy cream or milk',
              '1 cup (100g) breadcrumbs',
              '3 tablespoons butter, melted',
              '1 medium onion, finely chopped',
              '3 cloves garlic, minced',
              '1 teaspoon dried Italian herbs',
              'Salt and black pepper to taste',
              'Fresh herbs for garnish'
            ]),
            instructions: [
              'Preheat your oven to 375°F (190°C). Grease a 9x13 inch baking dish with butter or cooking spray.',
              'Prepare all vegetables by washing, peeling (if needed), and cutting into uniform bite-sized pieces.',
              'If using raw vegetables, blanch them in boiling water for 3-4 minutes to soften slightly. Drain well.',
              'In a large bowl, whisk together eggs, cream, salt, pepper, and Italian herbs until well combined.',
              'Add your prepared vegetables, chopped onion, minced garlic, and half of the cheddar cheese to the egg mixture. Stir to combine.',
              'Pour the mixture into the prepared baking dish, spreading it evenly with a spatula.',
              'Sprinkle the remaining cheddar cheese and Parmesan cheese over the top.',
              'In a small bowl, mix breadcrumbs with melted butter until well coated. Sprinkle this over the cheese layer.',
              'Cover the dish with aluminum foil and bake for 25 minutes.',
              'Remove foil and bake for an additional 15-20 minutes until the top is golden brown and the casserole is set in the center.',
              'Let the casserole rest for 5-10 minutes before serving. This helps it set and makes cutting easier.',
              'Garnish with fresh herbs, slice into portions, and serve warm. Perfect as a main dish or side!'
            ]
          }
        ];
      }

      // Diverse fallback food images
      const fallbackImages = [
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80', // Food bowl
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80', // Cooked food
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', // Salad
        'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80', // Pancakes
        'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=600&q=80', // Burger
        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', // Breakfast
        'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80', // Healthy bowl
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80', // Pizza
        'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&q=80', // Pasta
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', // Burger deluxe
      ];

      // Function to validate and clean image URLs
      const getValidImageUrl = (url: string, index: number) => {
        // Always use fallback images since they're reliable
        const fallbackIndex = index % fallbackImages.length;

        if (!url || typeof url !== 'string') {
          return fallbackImages[fallbackIndex];
        }

        // Check if URL is valid and from unsplash
        if (url.includes('unsplash.com') && url.startsWith('https://')) {
          try {
            // Remove any corrupted characters
            const cleanUrl = url.replace(/[^\x00-\x7F]/g, '').trim();
            // Validate URL structure
            new URL(cleanUrl);
            return cleanUrl;
          } catch {
            return fallbackImages[fallbackIndex];
          }
        }

        return fallbackImages[fallbackIndex];
      };

      // Add IDs to recipes and show them progressively
      const recipesWithIds = parsedRecipes.map((recipe: any, index: number) => ({
        ...recipe,
        id: `recipe-${index}`,
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || [],
        imageUrl: getValidImageUrl(recipe.imageUrl, index),
      }));
      
      // Show recipes one by one with a small delay for progressive loading effect
      console.log(`📊 Displaying ${recipesWithIds.length} recipes progressively...`);
      
      for (let i = 0; i < recipesWithIds.length; i++) {
        setRecipes(prev => [...prev, recipesWithIds[i]]);
        console.log(`✅ Recipe ${i + 1}/${recipesWithIds.length} displayed: ${recipesWithIds[i].name}`);
        
        // Small delay to create progressive loading effect
        if (i < recipesWithIds.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }

      console.log('🎉 All recipes displayed successfully!');

    } catch (error: any) {
      console.error('❌ Recipe search error:', error);

      // If error happened but we managed to create fallback recipes, they're already in parsedRecipes
      // Try one more time to set fallback recipes if we have ingredients
      if (ingredients.length > 0) {
        console.log('⚠️ Error occurred, creating emergency fallback recipes');

        const userIngredients = ingredients.map(ing => `${ing.quantity} ${ing.unit} ${ing.name}`);
        const emergencyRecipes = [
          {
            id: 'fallback-1',
            name: `Simple ${ingredients[0]?.name || 'Ingredient'} Dish`,
            description: `Easy recipe using your ingredients`,
            cookingTime: "20 minutes",
            difficulty: "Easy",
            cuisine: "Home Cooking",
            servings: 4,
            ingredients: userIngredients.concat(['Oil for cooking', 'Salt and pepper to taste']),
            instructions: [
              'Prepare all your ingredients by washing and cutting them.',
              'Heat a pan with oil over medium heat.',
              'Add your ingredients and cook until done.',
              'Season with salt and pepper.',
              'Serve hot and enjoy!'
            ],
            imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80'
          }
        ];

        setRecipes(emergencyRecipes);
        console.log('✅ Emergency fallback recipes set successfully');
        return; // Don't show error alert since we have recipes
      }

      // Only show error if we truly have no recipes to display
      Alert.alert(
        'Recipe Search',
        'Unable to load recipes. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const openRecipeDetail = (recipe: RecipeSuggestion) => {
    router.push({
      pathname: '../recipe-detail' as any,
      params: {
        recipeData: JSON.stringify(recipe),
      },
    });
  };

  return (
    <View className="flex-1 bg-black">
      <ScrollView className="flex-1">
        {/* Ingredients Section */}
        <View className="p-6 border-b border-gray-800">
          <Text className="text-2xl font-bold text-white mb-2">
            Your Ingredients
          </Text>
          <Text className="text-gray-400 mb-4">
            Add ingredients to find matching recipes
          </Text>

          {/* Ingredients List */}
          {ingredients.length > 0 && (
            <View className="mb-4">
              {ingredients.map((ingredient, index) => (
                <View
                  key={index}
                  className="bg-gray-900 rounded-lg p-3 mb-2 flex-row items-center justify-between border border-gray-800"
                >
                  <View className="flex-1">
                    <Text className="text-white font-semibold">
                      {ingredient.name}
                    </Text>
                    <Text className="text-gray-400 text-sm">
                      {ingredient.quantity} {ingredient.unit} • {ingredient.category}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => removeIngredient(index)}
                    className="p-2"
                  >
                    <Ionicons name="trash-outline" size={20} color="#dc2626" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Add Button */}
          <TouchableOpacity
            className="bg-green-600 rounded-lg py-4 mb-2"
            onPress={openAddModal}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="add" size={24} color="white" />
              <Text className="text-white text-center font-semibold text-base ml-2">
                Add Ingredient
              </Text>
            </View>
          </TouchableOpacity>

          {/* Search Button */}
          {ingredients.length > 0 && (
            <TouchableOpacity
              className={`bg-gray-800 border-2 border-green-600 rounded-lg py-4 ${loading ? 'opacity-50' : ''}`}
              onPress={searchRecipes}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#16a34a" />
              ) : (
                <Text className="text-green-600 text-center font-semibold text-base">
                  Search Recipes
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Recipes Results */}
        {recipes.length > 0 && (
          <View className="p-6">
            <Text className="text-xl font-bold text-white mb-4">
              Suggested Recipes
            </Text>
            {recipes.map((recipe) => (
              <TouchableOpacity
                key={recipe.id}
                className="bg-gray-900 rounded-xl mb-4 overflow-hidden border border-gray-800"
                onPress={() => openRecipeDetail(recipe)}
              >
                <View className="p-4">
                  <Text className="text-xl font-bold text-white mb-2">
                    {recipe.name}
                  </Text>

                  <Text className="text-gray-400 mb-3">
                    {recipe.description}
                  </Text>

                  {/* Recipe Info */}
                  <View className="flex-row flex-wrap gap-2">
                    <View className="flex-row items-center bg-gray-800 rounded-full px-3 py-1">
                      <Ionicons name="time-outline" size={16} color="#10b981" />
                      <Text className="text-gray-300 text-sm ml-1">
                        {recipe.cookingTime}
                      </Text>
                    </View>

                    <View className="flex-row items-center bg-gray-800 rounded-full px-3 py-1">
                      <Ionicons name="bar-chart-outline" size={16} color="#f59e0b" />
                      <Text className="text-gray-300 text-sm ml-1 capitalize">
                        {recipe.difficulty}
                      </Text>
                    </View>

                    <View className="flex-row items-center bg-gray-800 rounded-full px-3 py-1">
                      <Ionicons name="restaurant-outline" size={16} color="#8b5cf6" />
                      <Text className="text-gray-300 text-sm ml-1">
                        {recipe.cuisine}
                      </Text>
                    </View>

                    <View className="flex-row items-center bg-gray-800 rounded-full px-3 py-1">
                      <Ionicons name="people-outline" size={16} color="#3b82f6" />
                      <Text className="text-gray-300 text-sm ml-1">
                        {recipe.servings} servings
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Empty State */}
        {recipes.length === 0 && !loading && ingredients.length === 0 && (
          <View className="p-6 items-center">
            <Ionicons name="restaurant-outline" size={80} color="#374151" />
            <Text className="text-gray-400 text-center mt-4 text-base">
              Add ingredients to discover amazing recipes!
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add Ingredient Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/70">
          <View className="bg-gray-900 rounded-t-3xl p-6 max-h-[85%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-2xl font-bold text-white">
                Add Ingredient
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#9ca3af" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Item Name */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-300 mb-2">
                  Item Name
                </Text>
                <TextInput
                  className="border border-gray-700 bg-gray-800 text-white rounded-lg px-4 py-3 text-base"
                  placeholder="e.g., Tomatoes"
                  placeholderTextColor="#6b7280"
                  value={itemName}
                  onChangeText={setItemName}
                />
              </View>

              {/* Category */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-300 mb-2">
                  Category
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row">
                    {categories.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        className={`mr-2 px-4 py-2 rounded-lg ${selectedCategory === cat
                          ? 'bg-green-600'
                          : 'bg-gray-800'
                          }`}
                        onPress={() => setSelectedCategory(cat)}
                      >
                        <Text
                          className={`${selectedCategory === cat
                            ? 'text-white'
                            : 'text-gray-300'
                            }`}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Quantity and Unit */}
              <View className="flex-row mb-6">
                <View className="flex-1 mr-2">
                  <Text className="text-sm font-medium text-gray-300 mb-2">
                    Quantity
                  </Text>
                  <TextInput
                    className="border border-gray-700 bg-gray-800 text-white rounded-lg px-4 py-3 text-base"
                    placeholder="1"
                    placeholderTextColor="#6b7280"
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="numeric"
                  />
                </View>

                <View className="flex-1 ml-2">
                  <Text className="text-sm font-medium text-gray-300 mb-2">
                    Unit
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row">
                      {units.map((unit) => (
                        <TouchableOpacity
                          key={unit}
                          className={`mr-2 px-4 py-3 rounded-lg ${selectedUnit === unit ? 'bg-green-600' : 'bg-gray-800'
                            }`}
                          onPress={() => setSelectedUnit(unit)}
                        >
                          <Text
                            className={
                              selectedUnit === unit
                                ? 'text-white'
                                : 'text-gray-300'
                            }
                          >
                            {unit}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>
              </View>

              <TouchableOpacity
                className="bg-green-600 rounded-lg py-4"
                onPress={addIngredient}
              >
                <Text className="text-white text-center font-semibold text-base">
                  Add Ingredient
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
