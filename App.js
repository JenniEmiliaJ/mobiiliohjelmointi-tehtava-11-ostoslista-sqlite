import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  FlatList,
  Button,
} from 'react-native';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';

export default function App() {
  const [amount, setAmount] = useState('');
  const [product, setProduct] = useState('');
  const [ostoslista, setOstoslista] = useState([]);

  const db = SQLite.openDatabaseSync('ostosdb');

  const initialize = async () => {
    try {
      await db.execAsync(`
      CREATE TABLE IF NOT EXISTS ostoslista (id INTEGER PRIMARY KEY NOT NULL, product TEXT, amount TEXT);
    `);
      await updateList();
    } catch (error) {
      console.error('Could not open database', error);
    }
  };

  const saveItem = async () => {
    try {
      // annetaan parametreina tiedot, jotta haitallista koodia ei pääse suoritettavaksi, esim. sql injektiot
      await db.runAsync(
        `INSERT INTO ostoslista (product, amount) VALUES (?, ?)`,
        [product, amount]
      );
      await updateList();
      setProduct('');
      setAmount('');
    } catch (error) {
      console.error('Virhe ostoksen lisäämisessä');
    }
  };

  const updateList = async () => {
    try {
      const list = await db.getAllAsync('SELECT * from ostoslista'); // <-  vastauksena lista vastauksia jotka SELECT palauttaa
      setOstoslista(list);
    } catch (error) {
      console.error('Could not get items', error);
    }
  };

  const deleteItem = async (id) => {
    try {
      await db.runAsync('DELETE FROM ostoslista WHERE id=?', [id]);
      await updateList();
    } catch (error) {
      console.error('Could not delete item', error);
    }
  };

  useEffect(() => {
    initialize();
  }, []);

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Product"
        onChangeText={(product) => setProduct(product)}
        value={product}
      />
      <TextInput
        placeholder="Amount"
        onChangeText={(amount) => setAmount(amount)}
        value={amount}
      />
      <Button onPress={saveItem} title="SAVE" />
      <FlatList
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text>{item.product}</Text>
            <Text>{item.amount} </Text>
            <Text
              style={{ color: '#ff0000' }}
              onPress={() => deleteItem(item.id)}
            >
              bought
            </Text>
          </View>
        )}
        data={ostoslista}
      />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  input: {
    borderBottomWidth: 1,
    marginBottom: 10,
    padding: 5,
  },
  item: {
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
});
