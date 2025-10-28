// create-enterprise.dto.spec.ts
import { validate } from 'class-validator';
import { CreateEnterpriseDto } from './create-enterprise.dto';

describe('CreateEnterpriseDto', () => {
  let dto: CreateEnterpriseDto;

  beforeEach(() => {
    dto = new CreateEnterpriseDto();
    dto.cnpj = '12.345.678/0001-90';
    dto.legalName = 'Inovação Digital Ltda.';
    dto.tradingName = 'ID Tech Solutions';
    dto.foundationDate = '2022-04-07';
    dto.logo = 'http://luarDoSertao.com/logo.png';
    dto.mainAddress = 'Av. Paulista, 1000, 15º andar, São Paulo - SP';
    dto.sector = 'Tecnologia da Informação';
    dto.size = 'Grande';
    dto.mainPhone = '(11) 5555-1234';
    dto.generalEmail = 'contato@idtech.com.br';
    dto.website = 'https://www.idtech.com.br';
  });

  it('deve passar na validação com todos os campos corretos', async () => {
    const erros = await validate(dto);
    expect(erros.length).toBe(0);
  });

  it('deve falhar se campos obrigatórios estiverem vazios', async () => {
    dto.cnpj = '';
    dto.legalName = '';
    dto.mainAddress = '';
    dto.sector = '';
    dto.size = '';
    dto.foundationDate = '';

    const erros = await validate(dto);
    const propriedadesComErro = erros.map(e => e.property);

    expect(propriedadesComErro).toContain('cnpj');
    expect(propriedadesComErro).toContain('legalName');
    expect(propriedadesComErro).toContain('mainAddress');
    expect(propriedadesComErro).toContain('sector');
    expect(propriedadesComErro).toContain('size');
    expect(propriedadesComErro).toContain('foundationDate');
  });

  it('deve falhar se a logo não for uma URL válida', async () => {
    dto.logo = 'nao-e-url';
    const erros = await validate(dto);
    expect(erros.length).toBeGreaterThan(0);
    expect(erros[0].constraints).toHaveProperty('isUrl');
  });

  it('deve passar se campos opcionais estiverem ausentes', async () => {
    dto.tradingName = undefined;
    dto.mainPhone = undefined;
    dto.generalEmail = undefined;
    dto.website = undefined;

    const erros = await validate(dto);
    expect(erros.length).toBe(0);
  });

  it('deve falhar se um campo obrigatório receber um tipo errado', async () => {
    // @ts-ignore
    dto.size = 123; // tipo errado
    const erros = await validate(dto);
    expect(erros.length).toBeGreaterThan(0);
    expect(erros[0].constraints).toHaveProperty('isString');
  });
});
