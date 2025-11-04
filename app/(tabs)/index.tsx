import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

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

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [suggestedRecipes, setSuggestedRecipes] = useState<RecipeSuggestion[]>([]);

  // Curated fallback recipes - always available instantly
  const getFallbackRecipes = (): RecipeSuggestion[] => [
    {
      id: 'recipe-1',
      name: "Classic Margherita Pizza",
      description: "Simple and delicious Italian pizza with fresh basil",
      cookingTime: "30 minutes",
      difficulty: "Easy",
      cuisine: "Italian",
      servings: 4,
      ingredients: [
        "500g pizza dough (store-bought or homemade)",
        "1 cup (240ml) tomato sauce or crushed San Marzano tomatoes",
        "300g fresh mozzarella cheese, sliced or torn",
        "15-20 fresh basil leaves",
        "3 tablespoons extra virgin olive oil",
        "1 teaspoon sea salt",
        "1/2 teaspoon black pepper",
        "2 cloves garlic, minced (optional)",
        "Pinch of red pepper flakes (optional)"
      ],
      instructions: [
        "Preheat your oven to 450°F (230°C). If you have a pizza stone, place it in the oven while preheating for at least 30 minutes.",
        "On a lightly floured surface, roll out the pizza dough into a 12-inch circle, about 1/4 inch thick. Make the edges slightly thicker to create a crust.",
        "Transfer the dough to a pizza pan or parchment paper. If using a pizza stone, transfer the dough on parchment directly onto the preheated stone.",
        "Spread the tomato sauce evenly over the dough, leaving a 1/2-inch border around the edges. Season with salt, pepper, and minced garlic if using.",
        "Distribute the fresh mozzarella slices evenly over the sauce. Don't overload the pizza, as it can make it soggy.",
        "Drizzle 1 tablespoon of olive oil over the pizza and sprinkle with a pinch of salt.",
        "Bake in the preheated oven for 12-15 minutes, or until the crust is golden brown and the cheese is bubbling and slightly browned.",
        "Remove from oven and immediately top with fresh basil leaves. Drizzle with remaining olive oil and add red pepper flakes if desired.",
        "Let the pizza rest for 2-3 minutes before slicing. This helps the cheese set slightly and makes cutting easier.",
        "Slice into 8 pieces and serve hot. Enjoy your authentic Margherita pizza!"
      ],
      imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80"
    },
    {
      id: 'recipe-2',
      name: "Honey Garlic Chicken",
      description: "Tender chicken in a sweet and savory Asian glaze",
      cookingTime: "25 minutes",
      difficulty: "Easy",
      cuisine: "Asian",
      servings: 4,
      ingredients: [
        "800g boneless chicken thighs, cut into bite-sized pieces",
        "1/3 cup (80ml) honey",
        "1/4 cup (60ml) low-sodium soy sauce",
        "6 cloves garlic, minced",
        "2 tablespoons fresh ginger, grated",
        "2 tablespoons rice vinegar or apple cider vinegar",
        "1 tablespoon sesame oil",
        "2 tablespoons vegetable oil for cooking",
        "2 tablespoons cornstarch",
        "1/4 cup water",
        "2 tablespoons sesame seeds (white or black) for garnish",
        "3 green onions, sliced for garnish",
        "Salt and black pepper to taste"
      ],
      instructions: [
        "Pat the chicken pieces dry with paper towels and season lightly with salt and pepper. This helps achieve a better sear.",
        "In a small bowl, whisk together honey, soy sauce, minced garlic, grated ginger, rice vinegar, and sesame oil. Set this sauce aside.",
        "Heat vegetable oil in a large skillet or wok over medium-high heat until it shimmers.",
        "Add the chicken pieces in a single layer (work in batches if needed to avoid overcrowding). Cook for 4-5 minutes on each side until golden brown and cooked through.",
        "While chicken is cooking, mix cornstarch with water in a small bowl to create a slurry. This will thicken the sauce.",
        "Once chicken is cooked, reduce heat to medium and pour the honey garlic sauce over the chicken.",
        "Bring the sauce to a gentle simmer and cook for 2-3 minutes, stirring frequently to coat the chicken.",
        "Add the cornstarch slurry to the pan, stirring constantly. The sauce will thicken within 1-2 minutes into a glossy glaze.",
        "Remove from heat once the sauce coats the chicken beautifully and has a syrupy consistency.",
        "Transfer to a serving plate and garnish generously with sesame seeds and sliced green onions.",
        "Serve immediately over steamed jasmine rice or with stir-fried vegetables. Enjoy!"
      ],
      imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80"
    },
    {
      id: 'recipe-3',
      name: "Greek Salad Bowl",
      description: "Fresh Mediterranean salad with feta and olives",
      cookingTime: "15 minutes",
      difficulty: "Easy",
      cuisine: "Greek",
      servings: 4,
      ingredients: [
        "4 large ripe tomatoes, cut into wedges",
        "1 large cucumber, peeled and sliced into half-moons",
        "1 medium red onion, thinly sliced",
        "1 green bell pepper, seeded and cut into rings",
        "200g (7oz) authentic Greek feta cheese, cut into cubes or crumbled",
        "1 cup (150g) Kalamata olives, pitted",
        "1/4 cup (60ml) extra virgin olive oil",
        "2 tablespoons fresh lemon juice",
        "1 tablespoon red wine vinegar",
        "2 teaspoons dried oregano",
        "1 teaspoon dried basil",
        "Salt and freshly ground black pepper to taste",
        "Fresh parsley for garnish (optional)"
      ],
      instructions: [
        "Prepare all vegetables by washing them thoroughly. Cut tomatoes into wedges, slice cucumber into half-moons, and thinly slice the red onion.",
        "Cut the green bell pepper into rings and remove all seeds and white membrane for better taste.",
        "In a large serving bowl, combine the chopped tomatoes, cucumber, red onion, and bell pepper rings. Toss gently to mix.",
        "Add the Kalamata olives to the vegetable mixture. These add authentic Mediterranean flavor.",
        "In a small bowl or jar, whisk together olive oil, lemon juice, red wine vinegar, dried oregano, dried basil, salt, and black pepper to create the dressing.",
        "Pour the dressing over the vegetables and toss gently but thoroughly to ensure everything is well coated.",
        "Add the feta cheese on top. Traditionally, Greek salad has large chunks of feta rather than crumbling it throughout.",
        "Gently toss once more, being careful not to break up the feta too much.",
        "Let the salad rest for 5 minutes to allow flavors to meld together. This makes a huge difference in taste.",
        "Garnish with fresh parsley if desired and serve immediately. Perfect as a side dish or light main course with warm pita bread!"
      ],
      imageUrl: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80"
    },
    {
      id: 'recipe-4',
      name: "Beef Tacos Supreme",
      description: "Flavorful Mexican tacos with all the fixings",
      cookingTime: "20 minutes",
      difficulty: "Easy",
      cuisine: "Mexican",
      servings: 4,
      ingredients: [
        "500g ground beef (80/20 lean-to-fat ratio works best)",
        "8-10 taco shells (hard or soft, your preference)",
        "1 packet taco seasoning (or make your own: 1 tbsp chili powder, 1 tsp cumin, 1 tsp paprika, 1/2 tsp garlic powder, 1/2 tsp onion powder, salt, pepper)",
        "1/2 cup water",
        "2 cups shredded lettuce (iceberg or romaine)",
        "2 cups shredded cheddar cheese or Mexican blend",
        "2 large tomatoes, diced",
        "1 cup sour cream",
        "1 cup salsa (mild, medium, or hot based on preference)",
        "1 medium white onion, finely diced",
        "Fresh cilantro, chopped (optional)",
        "1 lime, cut into wedges",
        "Jalapeños, sliced (optional for heat)",
        "Hot sauce of your choice (optional)"
      ],
      instructions: [
        "Heat a large skillet over medium-high heat. Once hot, add the ground beef, breaking it up with a wooden spoon or spatula.",
        "Cook the beef for 5-7 minutes, stirring occasionally, until it's completely browned and no pink remains. Break it into small crumbles for the best taco filling.",
        "Drain excess fat from the pan by tilting it and carefully spooning out the grease, or use a colander. This makes the tacos less greasy.",
        "Return the pan to medium heat and add the taco seasoning and water. Stir well to combine.",
        "Let the mixture simmer for 3-5 minutes until the sauce thickens and coats the meat beautifully. Taste and adjust seasoning if needed.",
        "While the meat is cooking, warm your taco shells according to package instructions. For hard shells: bake at 325°F for 5-7 minutes. For soft tortillas: warm in a dry skillet for 30 seconds per side.",
        "Prepare all your toppings: shred lettuce, dice tomatoes and onions, grate cheese, and arrange everything in small bowls for a taco bar setup.",
        "To assemble tacos: Start with a warm shell, add 2-3 tablespoons of seasoned beef, then layer with lettuce, cheese, tomatoes, and onions.",
        "Top with a dollop of sour cream and salsa. Add cilantro, jalapeños, and a squeeze of fresh lime juice for extra flavor.",
        "Serve immediately while shells are crispy and meat is hot. Provide hot sauce on the side for those who like extra heat. Enjoy your taco feast!"
      ],
      imageUrl: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80"
    },
    {
      id: 'recipe-5',
      name: "Creamy Pasta Carbonara",
      description: "Rich Italian pasta with bacon and parmesan",
      cookingTime: "20 minutes",
      difficulty: "Medium",
      cuisine: "Italian",
      servings: 4,
      ingredients: [
        "400g spaghetti or fettuccine pasta",
        "200g thick-cut bacon or pancetta, diced into small pieces",
        "4 large egg yolks (save whites for another use)",
        "1 whole egg",
        "1 1/2 cups (150g) freshly grated Parmesan cheese (Parmigiano-Reggiano)",
        "1/2 cup (50g) freshly grated Pecorino Romano cheese",
        "3 cloves garlic, minced",
        "1 cup reserved pasta cooking water",
        "2 tablespoons olive oil",
        "Freshly ground black pepper (generous amount, at least 1 teaspoon)",
        "Salt for pasta water",
        "Fresh parsley for garnish (optional)"
      ],
      instructions: [
        "Bring a large pot of salted water to a boil. Use about 1 tablespoon of salt per liter of water - the pasta water should taste like the sea.",
        "While water is heating, prepare the egg mixture: In a medium bowl, whisk together egg yolks, whole egg, Parmesan, Pecorino, and a generous amount of freshly ground black pepper. Mix until smooth and creamy. Set aside.",
        "Heat olive oil in a large skillet over medium heat. Add the diced bacon or pancetta and cook for 6-8 minutes until crispy and golden. The fat rendered from the bacon adds incredible flavor.",
        "Add minced garlic to the bacon during the last minute of cooking. Stir constantly to prevent burning.",
        "Once water is boiling, add spaghetti and cook according to package directions until al dente (usually 8-10 minutes). Al dente means the pasta should have a slight bite to it.",
        "Before draining, reserve at least 1 cup of the starchy pasta cooking water. This is crucial for creating the creamy sauce!",
        "Drain the pasta but do NOT rinse it. The starch on the pasta helps the sauce cling better.",
        "Turn off the heat under the bacon pan. Add the hot drained pasta directly to the bacon pan and toss to combine.",
        "Remove pan from heat completely (this is important!). Working quickly, pour the egg and cheese mixture over the pasta while tossing constantly with tongs. The residual heat will cook the eggs gently without scrambling them.",
        "Add pasta water gradually, a few tablespoons at a time, while continuing to toss. The sauce should become silky, creamy, and coat every strand of pasta. Add more water if needed.",
        "The sauce should be glossy and creamy, not dry or clumpy. If it's too thick, add more pasta water. If it's too thin, add more grated cheese.",
        "Serve immediately in warm bowls. Top with extra Parmesan, freshly ground black pepper, and fresh parsley if desired. Carbonara waits for no one - eat it hot and fresh!"
      ],
      imageUrl: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&q=80"
    }
  ];

  // Load fallback recipes immediately on mount
  useEffect(() => {
    // Set fallback recipes immediately - no loading needed!
    setSuggestedRecipes(getFallbackRecipes());

    // Optional: Try to fetch AI recipes in background (won't block UI)
    // Comment out if you want instant load only
    // fetchSuggestedRecipes();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Just reload the same great recipes
    setSuggestedRecipes(getFallbackRecipes());
    setTimeout(() => setRefreshing(false), 500);
  };

  const openRecipeDetail = (recipe: RecipeSuggestion) => {
    router.push({
      pathname: '../recipe-detail' as any,
      params: {
        recipeData: JSON.stringify(recipe),
      },
    });
  };

  const quickActions = [
    {
      id: 1,
      title: 'MeghaMart Store',
      icon: 'cart',
      color: '#10b981',
      route: '/(tabs)/store',
    },
    {
      id: 2,
      title: 'Find Recipes',
      icon: 'search',
      color: '#f59e0b',
      route: '/(tabs)/recipes',
    },
    {
      id: 3,
      title: 'Scan Barcode',
      icon: 'barcode',
      color: '#3b82f6',
      route: '../barcode-scanner',
    },
    {
      id: 4,
      title: 'Community',
      icon: 'people',
      color: '#8b5cf6',
      route: '/(tabs)/community',
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-black"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#16a34a"
        />
      }
    >
      <View className="p-6">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-white mb-1">
            Welcome back! 👋
          </Text>
          <Text className="text-base text-gray-400">
            What would you like to cook today?
          </Text>
        </View>

        {/* Quick Actions */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-white mb-3">
            Quick Actions
          </Text>
          <View className="flex-row flex-wrap -mx-2">
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                className="w-1/2 px-2 mb-4"
                onPress={() => router.push(action.route as any)}
              >
                <View className="bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-800">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mb-2"
                    style={{ backgroundColor: action.color + '20' }}
                  >
                    <Ionicons
                      name={action.icon as any}
                      size={24}
                      color={action.color}
                    />
                  </View>
                  <Text className="text-sm font-semibold text-white">
                    {action.title}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-white mb-3">
            Recent Activity
          </Text>
          <View className="bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-800">
            <Text className="text-gray-400 text-center py-4">
              No recent activity yet. Start by adding your groceries!
            </Text>
          </View>
        </View>

        {/* Suggested Recipes */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-semibold text-white">
              Suggested Recipes
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/recipes')}>
              <Text className="text-green-600 font-medium">See All</Text>
            </TouchableOpacity>
          </View>

          {suggestedRecipes.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {suggestedRecipes.map((recipe) => (
                <TouchableOpacity
                  key={recipe.id}
                  className="bg-gray-900 rounded-xl mr-4 overflow-hidden border border-gray-800"
                  style={{ width: 280 }}
                  onPress={() => openRecipeDetail(recipe)}
                >
                  <Image
                    source={{ uri: recipe.imageUrl }}
                    className="w-full h-40 bg-gray-800"
                    resizeMode="cover"
                  />
                  <View className="p-4">
                    <Text className="text-lg font-bold text-white mb-1" numberOfLines={1}>
                      {recipe.name}
                    </Text>
                    <Text className="text-gray-400 text-sm mb-3" numberOfLines={2}>
                      {recipe.description}
                    </Text>

                    <View className="flex-row flex-wrap gap-2">
                      <View className="flex-row items-center bg-gray-800 rounded-full px-2 py-1">
                        <Ionicons name="time-outline" size={14} color="#10b981" />
                        <Text className="text-gray-300 text-xs ml-1">
                          {recipe.cookingTime}
                        </Text>
                      </View>

                      <View className="flex-row items-center bg-gray-800 rounded-full px-2 py-1">
                        <Ionicons name="bar-chart-outline" size={14} color="#f59e0b" />
                        <Text className="text-gray-300 text-xs ml-1 capitalize">
                          {recipe.difficulty}
                        </Text>
                      </View>

                      <View className="flex-row items-center bg-gray-800 rounded-full px-2 py-1">
                        <Ionicons name="restaurant-outline" size={14} color="#8b5cf6" />
                        <Text className="text-gray-300 text-xs ml-1">
                          {recipe.cuisine}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <View className="bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-800">
              <Text className="text-gray-400 text-center py-4">
                Fresh recipes will appear here automatically!
              </Text>
            </View>
          )}
        </View>

        {/* Tips Section */}
        <View className="bg-green-900 rounded-xl p-4 border border-green-700">
          <View className="flex-row items-start">
            <Ionicons name="bulb" size={24} color="#16a34a" />
            <View className="flex-1 ml-3">
              <Text className="text-base font-semibold text-green-400 mb-1">
                Pro Tip
              </Text>
              <Text className="text-sm text-green-300">
                Keep your grocery list updated to get the best recipe
                suggestions based on what you have!
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
