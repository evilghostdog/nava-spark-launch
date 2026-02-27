import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const STOCK_STORAGE_KEY = 'nava-admin-stock';

type Product = {
  id: string;
  name: string;
};

type StockByProductId = Record<string, number>;

const products: Product[] = [
  { id: 'mango-chili', name: 'Mango-Chili' },
  { id: 'cucumber-lime', name: 'Cucumber-Lime' },
  { id: 'hibiscus-ginger', name: 'Hibiscus-Ginger' },
  { id: 'grapefruit-rosemary', name: 'Grapefruit-Rosemary' },
];

const getInitialStock = (): StockByProductId =>
  products.reduce<StockByProductId>((acc, product) => {
    acc[product.id] = 0;
    return acc;
  }, {});

const Admin = () => {
  const [stock, setStock] = useState<StockByProductId>(getInitialStock);
  const [saleQuantity, setSaleQuantity] = useState<Record<string, number>>(() =>
    products.reduce<Record<string, number>>((acc, product) => {
      acc[product.id] = 1;
      return acc;
    }, {})
  );

  useEffect(() => {
    const savedStock = localStorage.getItem(STOCK_STORAGE_KEY);

    if (!savedStock) {
      return;
    }

    try {
      const parsed = JSON.parse(savedStock) as StockByProductId;
      setStock((current) => ({ ...current, ...parsed }));
    } catch {
      localStorage.removeItem(STOCK_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(stock));
  }, [stock]);

  const totalStock = useMemo(
    () => Object.values(stock).reduce((sum, count) => sum + count, 0),
    [stock]
  );

  const updateStock = (productId: string, value: string) => {
    const numericValue = Math.max(0, Number(value) || 0);
    setStock((current) => ({ ...current, [productId]: numericValue }));
  };

  const updateSaleQuantity = (productId: string, value: string) => {
    const numericValue = Math.max(1, Number(value) || 1);
    setSaleQuantity((current) => ({ ...current, [productId]: numericValue }));
  };

  const registerSale = (productId: string) => {
    setStock((current) => {
      const requestedSales = saleQuantity[productId] ?? 1;
      const available = current[productId] ?? 0;
      const nextValue = Math.max(0, available - requestedSales);

      return { ...current, [productId]: nextValue };
    });
  };

  return (
    <main className="min-h-screen bg-background py-10">
      <div className="container mx-auto max-w-5xl px-6">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Admin panel</p>
            <h1 className="text-3xl font-bold text-foreground">Stockbeheer</h1>
            <p className="text-muted-foreground">Vul je voorraad in en trek automatisch af per verkoop.</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className="px-3 py-1 text-sm">
              Totale stock: {totalStock}
            </Badge>
            <Button asChild variant="outline">
              <Link to="/">Terug naar website</Link>
            </Button>
          </div>
        </header>

        <div className="grid gap-4">
          {products.map((product) => (
            <Card key={product.id}>
              <CardHeader>
                <CardTitle>{product.name}</CardTitle>
                <CardDescription>
                  Huidige stock: <strong>{stock[product.id] ?? 0}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Stock instellen</label>
                    <Input
                      type="number"
                      min={0}
                      value={stock[product.id] ?? 0}
                      onChange={(event) => updateStock(product.id, event.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Aantal verkocht</label>
                    <Input
                      type="number"
                      min={1}
                      value={saleQuantity[product.id] ?? 1}
                      onChange={(event) => updateSaleQuantity(product.id, event.target.value)}
                    />
                  </div>

                  <div className="flex items-end">
                    <Button className="w-full" onClick={() => registerSale(product.id)}>
                      Verkoop registreren
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Admin;
