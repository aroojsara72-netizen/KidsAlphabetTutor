import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Switch,
  ImageBackground,
  Alert
} from "react-native";

import BASE_URL from "./config/api";

export default function GameLock({ route }) {

  const { childId } = route.params;

  const [games, setGames] = useState([]);

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {

    try {

      const res = await fetch(
        `${BASE_URL}/GameLock/${childId}`
      );

      const data = await res.json();

      setGames(data);

    } catch (err) {

      console.log(err);

    }

  };

  const changeStatus = async (item) => {

    try {

      const body = {

        ChildID: childId,

        GameName: item.GameName,

        IsLocked: !item.IsLocked

      };

      await fetch(

        `${BASE_URL}/GameLock`,

        {

          method: "POST",

          headers: {

            "Content-Type": "application/json"

          },

          body: JSON.stringify(body)

        }

      );

      const updated = games.map(g => {

        if (g.GameName === item.GameName) {

          return {

            ...g,

            IsLocked: !g.IsLocked

          };

        }

        return g;

      });

      setGames(updated);

    } catch (err) {

      Alert.alert("Error");

      console.log(err);

    }

  };

  const getEmoji = (name) => {

    if (name === "Animal Game")
      return "🐶";

    if (name === "Balloon Game")
      return "🎈";

    if (name === "Pointer Game")
      return "👉";

    return "🎮";

  };

  return (

<ImageBackground
source={require("../assests/background.png")}
style={styles.container}
>

<Text style={styles.heading}>

Game Lock

</Text>

<FlatList

data={games}

keyExtractor={(item)=>item.LockID.toString()}

renderItem={({item})=>(

<View style={styles.card}>

<Text style={styles.gameName}>

{getEmoji(item.GameName)} {item.GameName}

</Text>

<View style={styles.row}>

<Text style={styles.status}>

{item.IsLocked ? "Locked" : "Unlocked"}

</Text>

<Switch

value={item.IsLocked}

onValueChange={()=>changeStatus(item)}

thumbColor="#fff"

trackColor={{
false:"#4CAF50",
true:"#F44336"
}}

/>

</View>

</View>

)}

/>

</ImageBackground>

  );

}

const styles=StyleSheet.create({

container:{
flex:1,
paddingTop:60
},

heading:{
fontSize:28,
fontWeight:"bold",
alignSelf:"center",
backgroundColor:"#4CAF50",
padding:10,
paddingHorizontal:30,
borderRadius:25,
color:"#fff",
marginBottom:25
},

card:{
backgroundColor:"#fff",
marginHorizontal:20,
marginVertical:10,
padding:20,
borderRadius:15,
elevation:5
},

gameName:{
fontSize:20,
fontWeight:"bold"
},

row:{
marginTop:15,
flexDirection:"row",
justifyContent:"space-between",
alignItems:"center"
},

status:{
fontSize:16,
fontWeight:"bold",
color:"#444"
}

});